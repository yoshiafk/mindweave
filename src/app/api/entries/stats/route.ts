import { NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth-helpers";
import prisma from "@/lib/prisma";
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

    const getUTCDateString = (d: Date) => {
      const year = d.getUTCFullYear();
      const month = String(d.getUTCMonth() + 1).padStart(2, "0");
      const day = String(d.getUTCDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    };

    const parseUTCDate = (dateStr: string) => {
      const [year, month, day] = dateStr.split("-").map(Number);
      return new Date(Date.UTC(year, month - 1, day));
    };

    const getTodayDateString = (tz: string) => {
      try {
        return new Intl.DateTimeFormat("en-CA", {
          timeZone: tz,
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).format(new Date());
      } catch {
        return getUTCDateString(new Date());
      }
    };

    const uniqueDates = Array.from(
      new Set(entries.map((e) => getUTCDateString(e.entryDate)))
    ).sort((a, b) => b.localeCompare(a));

    let currentStreak = 0;
    let longestStreak = 0;

    const todayStr = getTodayDateString(timezone);
    const yesterdayDate = parseUTCDate(todayStr);
    yesterdayDate.setUTCDate(yesterdayDate.getUTCDate() - 1);
    const yesterdayStr = getUTCDateString(yesterdayDate);

    const wroteToday = uniqueDates.includes(todayStr);
    const wroteYesterday = uniqueDates.includes(yesterdayStr);

    if (wroteToday || wroteYesterday) {
      const checkDate = parseUTCDate(wroteToday ? todayStr : yesterdayStr);
      let checkStr = getUTCDateString(checkDate);
      while (uniqueDates.includes(checkStr)) {
        currentStreak++;
        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
        checkStr = getUTCDateString(checkDate);
      }
    }

    const ascendingDates = [...uniqueDates].reverse();
    if (ascendingDates.length > 0) {
      let tempStreak = 1;
      longestStreak = 1;
      for (let i = 1; i < ascendingDates.length; i++) {
        const prev = parseUTCDate(ascendingDates[i - 1]);
        const curr = parseUTCDate(ascendingDates[i]);
        const diffDays = Math.ceil(
          Math.abs(curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24)
        );
        if (diffDays === 1) tempStreak++;
        else if (diffDays > 1) tempStreak = 1;
        if (tempStreak > longestStreak) longestStreak = tempStreak;
      }
    }
    if (currentStreak > longestStreak) longestStreak = currentStreak;

    const totalWords = entries.reduce((sum, e) => sum + (e.wordCount || 0), 0);
    const averageWordsPerEntry = totalEntries > 0 ? Math.round(totalWords / totalEntries) : 0;

    const sevenDaysAgo = parseUTCDate(todayStr);
    sevenDaysAgo.setUTCDate(sevenDaysAgo.getUTCDate() - 7);
    const thirtyDaysAgo = parseUTCDate(todayStr);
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
    const rangeCutoff = parseUTCDate(todayStr);
    rangeCutoff.setUTCDate(rangeCutoff.getUTCDate() - rangeDays);

    const moodTimeline = entries
      .filter((e) => e.entryDate >= rangeCutoff)
      .reverse()
      .map((e) => {
        const moodKey = (e.moodAfter || e.moodBefore || "okay") as Mood;
        const score = MOOD_SCORES[moodKey] ?? 3;
        return {
          date: getUTCDateString(e.entryDate),
          mood: moodKey,
          score,
        };
      });

    return NextResponse.json({
      success: true,
      data: {
        totalEntries,
        distinctDays: uniqueDates.length,
        streaks: {
          current: currentStreak,
          longest: longestStreak,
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
