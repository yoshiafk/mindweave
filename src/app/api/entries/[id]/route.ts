import { NextResponse, type NextRequest, after } from "next/server";
import { requireAuth, hasPermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import prisma from "@/lib/prisma";
import { updateEntrySchema } from "@/lib/validators/entry";
import { logAudit } from "@/lib/audit";
import { sanitizeJournalHtml, countWords } from "@/lib/sanitize";
import { isGeminiConfigured } from "@/lib/ai/client";
import { generateReflection } from "@/lib/ai/reflection-generator";

interface RouteParams {
  params: Promise<{ id: string }>;
}

/**
 * GET /api/entries/[id]
 * Fetches a single entry by ID. Enforces ownership and the 7-day free tier limit.
 */
export async function GET(req: NextRequest, { params }: RouteParams) {
  const authResult = await requireAuth([PERMISSIONS.VIEW_ENTRIES]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  const { id } = await params;
  const entryId = parseInt(id, 10);

  if (isNaN(entryId)) {
    return NextResponse.json(
      { success: false, message: "Invalid entry ID" },
      { status: 400 }
    );
  }

  try {
    const entry = await prisma.journalEntry.findUnique({
      where: { id: entryId },
      include: {
        reflections: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!entry) {
      return NextResponse.json(
        { success: false, message: "Entry not found" },
        { status: 404 }
      );
    }

    if (entry.userId !== userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access to entry" },
        { status: 403 }
      );
    }

    // Enforce 7-day limit on retrieval for users without unlimited_history
    if (!hasPermission(user.permissions, PERMISSIONS.UNLIMITED_HISTORY)) {
      const cutoffDate = new Date();
      cutoffDate.setUTCDate(cutoffDate.getUTCDate() - 7);
      cutoffDate.setUTCHours(0, 0, 0, 0);

      if (entry.entryDate < cutoffDate) {
        return NextResponse.json(
          {
            success: false,
            message: "This entry is older than 7 days. Upgrade to Premium to access your full history.",
            code: "HISTORY_LIMIT_EXCEEDED",
          },
          { status: 403 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      data: entry,
    });
  } catch (error) {
    console.error("Failed to fetch single entry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/entries/[id]
 * Updates a single entry. Validates inputs, checks ownership, and updates word count.
 */
export async function PUT(req: NextRequest, { params }: RouteParams) {
  const authResult = await requireAuth([PERMISSIONS.WRITE_ENTRY]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  const { id } = await params;
  const entryId = parseInt(id, 10);

  if (isNaN(entryId)) {
    return NextResponse.json(
      { success: false, message: "Invalid entry ID" },
      { status: 400 }
    );
  }

  try {
    const entry = await prisma.journalEntry.findUnique({
      where: { id: entryId },
    });

    if (!entry) {
      return NextResponse.json(
        { success: false, message: "Entry not found" },
        { status: 404 }
      );
    }

    if (entry.userId !== userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access to entry" },
        { status: 403 }
      );
    }

    const body = await req.json();
    const parsedBody = updateEntrySchema.safeParse(body);

    if (!parsedBody.success) {
      return NextResponse.json(
        { success: false, error: parsedBody.error.flatten() },
        { status: 400 }
      );
    }

    const {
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

    // Prepare update data
    const updateData: {
      entryText?: string;
      wordCount?: number;
      moodBefore?: string | null;
      moodAfter?: string | null;
      tags?: string[];
      emotionNuances?: string[];
      contextFactors?: string[];
      templateUsed?: string | null;
      isVoiceTranscription?: boolean;
    } = {};
    if (entryText !== undefined) {
      const sanitized = sanitizeJournalHtml(entryText);
      updateData.entryText = sanitized;
      updateData.wordCount = countWords(sanitized);
    }
    if (moodBefore !== undefined) updateData.moodBefore = moodBefore;
    if (moodAfter !== undefined) updateData.moodAfter = moodAfter;
    if (tags !== undefined) updateData.tags = tags;
    if (emotionNuances !== undefined) updateData.emotionNuances = emotionNuances;
    if (contextFactors !== undefined) updateData.contextFactors = contextFactors;
    if (templateUsed !== undefined) updateData.templateUsed = templateUsed;
    if (isVoiceTranscription !== undefined) updateData.isVoiceTranscription = isVoiceTranscription;

    const updatedEntry = await prisma.journalEntry.update({
      where: { id: entryId },
      data: updateData,
    });

    await logAudit({
      userId,
      action: "update_entry",
      resourceType: "journal_entry",
      resourceId: entryId,
      status: "success",
    });

    // If finalized (after autosave drafts), trigger reflection if permitted and none exists yet
    if (
      finalize &&
      hasPermission(user.permissions, PERMISSIONS.RECEIVE_AI_REFLECTIONS) &&
      isGeminiConfigured()
    ) {
      after(async () => {
        try {
          const existingCount = await prisma.aiReflection.count({ where: { entryId } });
          if (existingCount > 0) return;

          const pref = await prisma.userPreference.findUnique({ where: { userId } });
          if (pref?.aiInvolvementLevel === "minimal" || pref?.enableReflectiveResponses === false) {
            return;
          }

          const reflectionText = await generateReflection({
            entryText: updatedEntry.entryText,
            moodBefore: updatedEntry.moodBefore,
            moodAfter: updatedEntry.moodAfter,
            tags: updatedEntry.tags,
            emotionNuances: updatedEntry.emotionNuances,
            contextFactors: updatedEntry.contextFactors,
            preferredLanguage: pref?.preferredLanguage,
          });
          if (reflectionText) {
            await prisma.aiReflection.create({
              data: { entryId, userId, reflectionText, reflectionType: "post_entry" },
            });
          }
        } catch (aiError) {
          console.error("Background AI reflection generation failed:", aiError);
        }
      });
    }

    return NextResponse.json({
      success: true,
      data: updatedEntry,
    });
  } catch (error) {
    console.error("Failed to update entry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/entries/[id]
 * Deletes a single entry and audits the action. Related AI reflections are cascade deleted by DB configuration.
 */
export async function DELETE(req: NextRequest, { params }: RouteParams) {
  const authResult = await requireAuth([PERMISSIONS.WRITE_ENTRY]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  const { id } = await params;
  const entryId = parseInt(id, 10);

  if (isNaN(entryId)) {
    return NextResponse.json(
      { success: false, message: "Invalid entry ID" },
      { status: 400 }
    );
  }

  try {
    const entry = await prisma.journalEntry.findUnique({
      where: { id: entryId },
    });

    if (!entry) {
      return NextResponse.json(
        { success: false, message: "Entry not found" },
        { status: 404 }
      );
    }

    if (entry.userId !== userId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access to entry" },
        { status: 403 }
      );
    }

    await prisma.journalEntry.delete({
      where: { id: entryId },
    });

    await logAudit({
      userId,
      action: "delete_entry",
      resourceType: "journal_entry",
      resourceId: entryId,
      status: "success",
    });

    return NextResponse.json({
      success: true,
      message: "Entry deleted successfully",
    });
  } catch (error) {
    console.error("Failed to delete entry:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
