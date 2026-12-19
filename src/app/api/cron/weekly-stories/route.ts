import { NextResponse } from "next/server";
import { subDays } from "date-fns";
import prisma from "@/lib/prisma";
import { isGeminiConfigured } from "@/lib/ai/client";
import { generateWeeklyStory } from "@/lib/ai/story-generator";
import { timingSafeBearerCheck } from "@/lib/security";
import type { NarrativeStyle } from "@/types";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (!timingSafeBearerCheck(authHeader, process.env.CRON_SECRET)) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  if (!isGeminiConfigured()) {
    return NextResponse.json({
      success: true,
      skipped: true,
      reason: "GEMINI_API_KEY not configured",
    });
  }

  try {
    const endDate = new Date();
    const startDate = subDays(endDate, 6);

    const users = await prisma.user.findMany({
      where: {
        isActive: true,
        preferences: {
          aiInvolvementLevel: { not: "minimal" },
        },
      },
      select: {
        id: true,
        name: true,
        preferences: { select: { narrativeStylePreference: true } },
        entries: {
          where: { entryDate: { gte: startDate, lte: endDate } },
          orderBy: { entryDate: "asc" },
          select: {
            entryDate: true,
            entryText: true,
            moodBefore: true,
            moodAfter: true,
            tags: true,
          },
        },
      },
    });

    let generatedCount = 0;
    for (const user of users) {
      if (user.entries.length < 2) continue;

      const existing = await prisma.weeklyStory.findFirst({
        where: { userId: user.id, weekStartDate: { gte: startDate } },
      });
      if (existing) continue;

      const style = (user.preferences?.narrativeStylePreference || "third_person") as NarrativeStyle;
      try {
        const story = await generateWeeklyStory({
          entries: user.entries,
          narrativeStyle: style,
          userName: user.name,
        });

        await prisma.weeklyStory.create({
          data: {
            userId: user.id,
            weekStartDate: startDate,
            weekEndDate: endDate,
            storyTitle: story.title,
            storyContent: story.content,
            narrativeStyle: style,
            emotionalJourney: story.emotionalJourney,
            keyThemes: story.themes,
            highlightedQuotes: story.quotes,
            strengthRecognition: story.strengthRecognition,
            entryCount: user.entries.length,
            aiProcessingTime: story.processingTimeMs,
          },
        });
        generatedCount++;
      } catch (err) {
        console.error(`Cron story generation failed for user ${user.id}:`, err);
      }
    }

    return NextResponse.json({ success: true, generatedCount });
  } catch (error) {
    console.error("Weekly stories cron failed:", error);
    return NextResponse.json({ success: false, message: "Cron failed" }, { status: 500 });
  }
}
