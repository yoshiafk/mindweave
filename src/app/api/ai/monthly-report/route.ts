import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { isGeminiConfigured } from "@/lib/ai/client";
import { generateMonthlyReport } from "@/lib/ai/report-generator";
import { checkAiRateLimit } from "@/lib/rate-limit";

const bodySchema = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/, "month must be YYYY-MM"),
});

export async function POST(req: Request) {
  const authResult = await requireAuth([PERMISSIONS.GENERATE_MONTHLY_REPORT]);
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  try {
    const body = await req.json();
    const parsed = bodySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: "Invalid month format (expected YYYY-MM)" },
        { status: 400 }
      );
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: "Monthly reflections are temporarily unavailable. Please try again later.",
        },
        { status: 503 }
      );
    }

    const rl = await checkAiRateLimit(`monthly-report:${userId}`);
    if (rl && !rl.success) {
      return NextResponse.json(
        { success: false, message: "Please wait a little while before weaving another monthly reflection." },
        { status: 429 }
      );
    }

    const { month } = parsed.data;
    const [year, mon] = month.split("-").map(Number);
    const start = new Date(Date.UTC(year, mon - 1, 1));
    const end = new Date(Date.UTC(year, mon, 0, 23, 59, 59));

    const [entries, stories, insights, pref] = await Promise.all([
      prisma.journalEntry.findMany({
        where: { userId, entryDate: { gte: start, lte: end } },
        orderBy: { entryDate: "asc" },
        select: {
          entryDate: true,
          entryText: true,
          moodBefore: true,
          moodAfter: true,
          tags: true,
          wordCount: true,
        },
      }),
      prisma.weeklyStory.findMany({
        where: { userId, weekStartDate: { gte: start, lte: end } },
        select: { storyTitle: true },
      }),
      prisma.patternInsight.findMany({
        where: { userId, createdAt: { gte: start, lte: end } },
        select: { insightTitle: true },
      }),
      prisma.userPreference.findUnique({
        where: { userId },
        select: { preferredLanguage: true },
      }),
    ]);

    if (entries.length < 3) {
      return NextResponse.json(
        {
          success: false,
          message: `Write at least 3 entries this month to weave your monthly reflection (${entries.length}/3).`,
        },
        { status: 400 }
      );
    }

    const report = await generateMonthlyReport({
      entries,
      storyTitles: stories.map((s) => s.storyTitle || "Weekly Story"),
      insightTitles: insights
        .map((i) => i.insightTitle)
        .filter((t): t is string => Boolean(t)),
      month,
      preferredLanguage: pref?.preferredLanguage,
    });

    return NextResponse.json({ success: true, data: report });
  } catch (error) {
    console.error("POST /api/ai/monthly-report error:", error);
    return NextResponse.json(
      { success: false, message: "Could not weave your monthly reflection right now." },
      { status: 500 }
    );
  }
}
