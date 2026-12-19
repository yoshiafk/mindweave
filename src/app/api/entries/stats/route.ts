import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";
import { calculateWritingRhythm, parseUtcDate, toUtcDateString } from "@/lib/streaks";
import { MOOD_SCORES, type Mood } from "@/types";

/**
 * GET /api/entries/stats?range=7d|30d|90d
 * Calculates journaling stats, mood timeline, and distinct writing days.
 */
export async function GET(request: Request) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { searchParams } = new URL(request.url);
  const rangeParam = searchParams.get("range") || "30d";
  const rangeDays = rangeParam === "7d" ? 7 : rangeParam === "90d" ? 90 : 30;

  const timezone =
    searchParams.get("tz")?.trim() ||
    request.headers.get("x-vercel-ip-timezone") ||
    Intl.DateTimeFormat().resolvedOptions().timeZone ||
    "UTC";

  try {
    const entries = await prisma.journalEntry.findMany({
      where: { userId },
      select: {
        entryDate: true,
        wordCount: true,
        moodBefore: true,
        moodAfter: true,
        tags: true,
      },
      orderBy: { entryDate: "desc" },
    });

    const totalEntries = entries.length;
    const rhythm = calculateWritingRhythm(
      entries.map((e) => e.entryDate),
      timezone
    );
    const { current: currentStreak, longest: longestStreak, distinctDays, todayStr, recentDays } = rhythm;

    const totalWords = entries.reduce((sum, e) => sum + (e.wordCount || 0), 0);
    const averageWordsPerEntry = totalEntries > 0 ? Math.round(totalWords / totalEntries) : 0;

    const sevenDaysAgo = parseUtcDate(todayStr);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);
    const thirtyDaysAgo = parseUtcDate(todayStr);
    thirtyDaysAgo.setUTCDate(thirtyDaysAgo.getUTCDate() - 30);

    const entriesThisWeek = entries.filter((e) => e.entryDate >= sevenDaysAgo).length;
    const entriesThisMonth = entries.filter((e) => e.entryDate >= thirtyDaysAgo).length;

    const moodDistribution: Record<string, number> = {
      heavy: 0,
      sad: 0,
      okay: 0,
      good: 0,
      great: 0,
    };

    entries.forEach((e) => {
      if (e.moodBefore && e.moodBefore in moodDistribution) {
        moodDistribution[e.moodBefore]++;
      }
    });

    const tagCounts: Record<string, number> = {};
    entries.forEach((e) => {
      e.tags.forEach((tag) => {
        tagCounts[tag] = (tagCounts[tag] || 0) + 1;
      });
    });

    const commonTags = Object.entries(tagCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 8);

    // Mood timeline for charts within selected range
    const rangeCutoff = parseUtcDate(todayStr);
    rangeCutoff.setUTCDate(rangeCutoff.getUTCDate() - rangeDays);

    const moodTimeline = entries
      .filter((e) => e.entryDate >= rangeCutoff)
      .reverse()
      .map((e) => {
        const moodKey = (e.moodAfter || e.moodBefore || "okay") as Mood;
        const score = MOOD_SCORES[moodKey] ?? 3;
        return {
          date: toUtcDateString(e.entryDate),
          mood: moodKey,
          score,
        };
      });

    return NextResponse.json({
      success: true,
      data: {
        totalEntries,
        distinctDays,
        streaks: {
          current: currentStreak,
          longest: longestStreak,
          recentDays,
        },
        wordCount: {
          total: totalWords,
          average: averageWordsPerEntry,
        },
        volume: {
          week: entriesThisWeek,
          month: entriesThisMonth,
        },
        moodDistribution,
        commonTags,
        moodTimeline,
      },
    });
  } catch (error) {
    console.error("Failed to generate journal statistics:", error);
    return NextResponse.json(
      { success: false, message: "Internal server error" },
      { status: 500 }
    );
  }
}
