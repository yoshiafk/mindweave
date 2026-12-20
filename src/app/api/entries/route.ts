import { NextResponse, type NextRequest } from "next/server";
import { after } from "next/server";
import { requireAuth, hasPermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import prisma from "@/lib/prisma";
import { createEntrySchema, entryQuerySchema } from "@/lib/validators/entry";
import { logAudit } from "@/lib/audit";
import { isGeminiConfigured } from "@/lib/ai/client";
import { generateReflection } from "@/lib/ai/reflection-generator";
import { checkAndCreateMilestones } from "@/lib/milestones";
import { sanitizeJournalHtml, countWords } from "@/lib/sanitize";

/**
 * GET /api/entries
 * Returns a list of journal entries for the current user.
 * Enforces a 7-day history limit for "free" tier accounts.
 */
export async function GET(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.VIEW_ENTRIES]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  // Parse query parameters
  const { searchParams } = new URL(req.url);
  const queryObj = Object.fromEntries(searchParams.entries());
  const parsedQuery = entryQuerySchema.safeParse(queryObj);

  if (!parsedQuery.success) {
    return NextResponse.json(
      { success: false, error: parsedQuery.error.flatten() },
      { status: 400 }
    );
  }

  const { page, limit, sort, startDate, endDate, mood, tag } = parsedQuery.data;

  // Build where conditions
  const where: {
    userId: number;
    entryDate?: {
      gte?: Date;
      lte?: Date;
    };
    OR?: Array<{ moodBefore: string } | { moodAfter: string }>;
    tags?: {
      has: string;
    };
  } = { userId };

  // Enforce 7-day history limit for users without unlimited_history
  const hasUnlimitedHistory = hasPermission(user.permissions, PERMISSIONS.UNLIMITED_HISTORY);
  let freeCutoff: Date | null = null;
  if (!hasUnlimitedHistory) {
    freeCutoff = new Date();
    freeCutoff.setUTCDate(freeCutoff.getUTCDate() - 7);
    freeCutoff.setUTCHours(0, 0, 0, 0);
    where.entryDate = { gte: freeCutoff };
  }

  // Handle start/end date filters without bypassing the free-tier cutoff
  if (startDate || endDate) {
    where.entryDate = where.entryDate || {};
    if (startDate) {
      const requestedStart = new Date(startDate);
      where.entryDate.gte = freeCutoff
        ? new Date(Math.max(freeCutoff.getTime(), requestedStart.getTime()))
        : requestedStart;
    }
    if (endDate) {
      where.entryDate.lte = new Date(endDate);
    }
  }

  // Handle mood filter (covers both moodBefore and moodAfter matches)
  if (mood) {
    where.OR = [
      { moodBefore: mood },
      { moodAfter: mood },
    ];
  }

  // Handle tag filter
  if (tag) {
    where.tags = {
      has: tag,
    };
  }

  try {
    const skip = (page - 1) * limit;

    const [total, entries] = await Promise.all([
      prisma.journalEntry.count({ where }),
      prisma.journalEntry.findMany({
        where,
        orderBy: { entryDate: sort },
        skip,
        take: limit,
        include: {
          reflections: {
            orderBy: { createdAt: "desc" },
            take: 1,
          },
        },
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: entries,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Failed to fetch entries:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/entries
 * Creates a new journal entry.
 * Recalculates word counts, updates last login, handles first_entry milestone,
 * and schedules background AI reflections via next/server after().
 */
export async function POST(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.WRITE_ENTRY]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  try {
    const body = await req.json();
    const parsedBody = createEntrySchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: parsedBody.error.flatten() },
        { status: 400 }
      );
    }

    const {
      entryDate,
      entryText,
      moodBefore,
      moodAfter,
      tags,
      emotionNuances,
      contextFactors,
      templateUsed,
      isVoiceTranscription,
      finalize,
    } = parsedBody.data;

    // Sanitize HTML and compute accurate word count from plain text
    const sanitizedText = sanitizeJournalHtml(entryText);
    const wordCount = countWords(sanitizedText);

    // Create journal entry
    const entry = await prisma.journalEntry.create({
      data: {
        userId,
        entryDate: new Date(entryDate),
        entryText: sanitizedText,
        moodBefore: moodBefore || null,
        moodAfter: moodAfter || null,
        tags,
        emotionNuances,
        contextFactors,
        templateUsed: templateUsed || null,
        wordCount,
        isVoiceTranscription,
      },
    });

    // Evaluate milestones cleanly
    const newlyAchieved = await checkAndCreateMilestones(userId);
    const milestoneUnlocked = newlyAchieved[0] ?? null;

    // Defer audit log so saving an entry returns immediately
    after(async () => {
      try {
        await logAudit({
          userId,
          action: "create_entry",
          resourceType: "journal_entry",
          resourceId: entry.id,
          status: "success",
        });
      } catch (auditError) {
        console.error("Deferred create_entry audit failed:", auditError);
      }
    });

    // Schedule background AI reflection only when finalized and permitted
    const canReflect =
      finalize &&
      hasPermission(user.permissions, PERMISSIONS.RECEIVE_AI_REFLECTIONS) &&
      isGeminiConfigured();

    if (canReflect) {
      after(async () => {
        try {
          const pref = await prisma.userPreference.findUnique({
            where: { userId },
          });

          const isMinimalAi = pref?.aiInvolvementLevel === "minimal";
          const isReflectionsDisabled = pref?.enableReflectiveResponses === false;

          if (isMinimalAi || isReflectionsDisabled) {
            return;
          }

          const recent = await prisma.journalEntry.findMany({
            where: { userId, id: { not: entry.id } },
            orderBy: { entryDate: "desc" },
            take: 3,
            select: { entryText: true },
          });

          const reflectionText = await generateReflection({
            entryText: sanitizedText,
            moodBefore,
            moodAfter,
            tags,
            emotionNuances,
            contextFactors,
            recentEntries: recent.map((r) => r.entryText),
            preferredLanguage: pref?.preferredLanguage,
          });

          if (reflectionText) {
            await prisma.aiReflection.create({
              data: {
                entryId: entry.id,
                userId,
                reflectionText,
                reflectionType: "post_entry",
              },
            });
          }
        } catch (aiError) {
          console.error("Background AI reflection generation failed:", aiError);
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: entry,
      milestoneUnlocked: milestoneUnlocked ? {
        type: milestoneUnlocked.milestoneType,
        title: milestoneUnlocked.milestoneTitle,
      } : null,
    }, { status: 201 });

  } catch (error) {
    console.error("Failed to create entry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
