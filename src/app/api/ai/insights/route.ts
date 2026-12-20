import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { isGeminiConfigured } from "@/lib/ai/client";
import { analyzePatterns } from "@/lib/ai/insight-analyzer";
import { checkAiRateLimit } from "@/lib/rate-limit";

const querySchema = z.object({
  type: z.string().optional(),
  acknowledged: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().min(1).max(50).default(20),
});

export async function GET(req: NextRequest) {
  const authResult = await requireAuth([PERMISSIONS.VIEW_PATTERN_INSIGHTS]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { searchParams } = new URL(req.url);
  const parsed = querySchema.safeParse(Object.fromEntries(searchParams.entries()));
  if (!parsed.success) {
    return NextResponse.json({ success: false, message: "Invalid query" }, { status: 400 });
  }

  const { type, acknowledged, page, limit } = parsed.data;
  const where = {
    userId,
    ...(type ? { insightType: type } : {}),
    ...(acknowledged !== undefined ? { isAcknowledged: acknowledged === "true" } : {}),
  };

  try {
    const [total, insights] = await Promise.all([
      prisma.patternInsight.count({ where }),
      prisma.patternInsight.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
    ]);

    return NextResponse.json({
      success: true,
      data: insights,
      meta: { total, page, limit, totalPages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (error) {
    console.error("GET /api/ai/insights error:", error);
    return NextResponse.json({ success: false, message: "Failed to load insights" }, { status: 500 });
  }
}

export async function POST() {
  const authResult = await requireAuth([PERMISSIONS.VIEW_PATTERN_INSIGHTS]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: "Emotional patterns are temporarily unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    const rl = await checkAiRateLimit(`insights:${userId}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Please wait a little while before checking for patterns again." },
        { status: 429 }
      );
    }

    const endDate = new Date();
    const startDate = new Date();
    startDate.setUTCDate(startDate.getUTCDate() - 30);

    const [entries, existing, pref] = await Promise.all([
      prisma.journalEntry.findMany({
        where: { userId, entryDate: { gte: startDate } },
        orderBy: { entryDate: "asc" },
        select: {
          entryDate: true,
          entryText: true,
          moodBefore: true,
          moodAfter: true,
          tags: true,
          emotionNuances: true,
          contextFactors: true,
        },
      }),
      prisma.patternInsight.findMany({
        where: { userId },
        select: { insightTitle: true },
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.userPreference.findUnique({
        where: { userId },
        select: { preferredLanguage: true },
      }),
    ]);

    const distinctDays = new Set(
      entries.map((e) => e.entryDate.toISOString().slice(0, 10))
    ).size;

    if (distinctDays < 7) {
      return NextResponse.json(
        {
          success: false,
          message: `Keep writing! We need at least 7 days of entries to spot meaningful patterns (${distinctDays}/7).`,
        },
        { status: 400 }
      );
    }

    const { insights } = await analyzePatterns({
      entries,
      preferredLanguage: pref?.preferredLanguage,
      existingInsightTitles: existing
        .map((e) => e.insightTitle)
        .filter((t): t is string => Boolean(t)),
    });

    const created = await prisma.$transaction(
      insights.map((ins) =>
        prisma.patternInsight.create({
          data: {
            userId,
            insightType: ins.type,
            insightTitle: ins.title,
            insightDescription: ins.description,
            supportingData: ins.supportingData,
            dateRangeStart: startDate,
            dateRangeEnd: endDate,
            confidenceScore: ins.confidenceScore,
          },
        })
      )
    );

    return NextResponse.json({ success: true, data: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/ai/insights error:", error);
    return NextResponse.json(
      { success: false, message: "Could not look for patterns right now." },
      { status: 500 }
    );
  }
}
