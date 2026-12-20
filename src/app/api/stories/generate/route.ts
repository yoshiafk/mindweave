import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth, hasPermission } from "@/lib/auth-helpers";
import { PERMISSIONS } from "@/config/permissions";
import { generateStorySchema } from "@/lib/validators/story";
import { generateWeeklyStory } from "@/lib/ai/story-generator";
import { isGeminiConfigured } from "@/lib/ai/client";
import { checkAiRateLimit } from "@/lib/rate-limit";
import { checkAndCreateMilestones } from "@/lib/milestones";
import { logAudit } from "@/lib/audit";

export async function POST(req: Request) {
  const authResult = await requireAuth([PERMISSIONS.GENERATE_WEEKLY_STORY]);
  if ("error" in authResult) return authResult.error;
  const { user } = authResult;
  const userId = parseInt(user.id, 10);

  try {
    const body = await req.json();
    const parsed = generateStorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid story request",
          errors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const { weekStartDate, narrativeStyle } = parsed.data;

    // Free users may only use third_person
    if (
      narrativeStyle !== "third_person" &&
      !hasPermission(user.permissions, PERMISSIONS.MULTIPLE_STORY_STYLES)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Premium includes Letter and Chapter story voices.",
          code: "PREMIUM_STYLE_REQUIRED",
        },
        { status: 403 }
      );
    }

    // Rate limit AI calls (free tier: 4/week)
    if (!hasPermission(user.permissions, PERMISSIONS.MULTIPLE_STORY_STYLES)) {
      const rl = await checkAiRateLimit(`story:${userId}`);
      if (rl && !rl.success) {
        return NextResponse.json(
          {
            success: false,
            message: "You've woven all your weekly stories for this week. Check back next week.",
          },
          { status: 429 }
        );
      }
    }

    if (!isGeminiConfigured()) {
      return NextResponse.json(
        {
          success: false,
          message: "Story weaving is temporarily unavailable. Please try again later.",
          code: "AI_NOT_CONFIGURED",
        },
        { status: 503 }
      );
    }

    const startDate = new Date(`${weekStartDate}T00:00:00.000Z`);
    const endDate = new Date(startDate);
    endDate.setUTCDate(endDate.getUTCDate() + 6);

    const [entries, pref] = await Promise.all([
      prisma.journalEntry.findMany({
        where: {
          userId,
          entryDate: {
            gte: startDate,
            lte: endDate,
          },
        },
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
      prisma.userPreference.findUnique({
        where: { userId },
        select: { preferredLanguage: true },
      }),
    ]);

    if (entries.length < 2) {
      return NextResponse.json(
        {
          success: false,
          message: `Write at least 2 entries for this week to weave your story (${entries.length}/2 so far).`,
          code: "INSUFFICIENT_ENTRIES",
        },
        { status: 400 }
      );
    }

    const generated = await generateWeeklyStory({
      entries,
      narrativeStyle,
      userName: user.name || "Friend",
      preferredLanguage: pref?.preferredLanguage,
    });

    const story = await prisma.weeklyStory.create({
      data: {
        userId,
        weekStartDate: startDate,
        weekEndDate: endDate,
        storyTitle: generated.title,
        storyContent: generated.content,
        narrativeStyle,
        emotionalJourney: generated.emotionalJourney,
        keyThemes: generated.themes,
        highlightedQuotes: generated.quotes,
        strengthRecognition: generated.strengthRecognition,
        entryCount: entries.length,
        aiProcessingTime: generated.processingTimeMs,
      },
    });

    await checkAndCreateMilestones(userId);
    await logAudit({
      userId,
      action: "generate_story",
      resourceType: "weekly_story",
      resourceId: story.id,
      status: "success",
    });

    return NextResponse.json({ success: true, data: story }, { status: 201 });
  } catch (error) {
    console.error("POST /api/stories/generate error:", error);
    return NextResponse.json(
      { success: false, message: "Could not weave your story right now. Please try again shortly." },
      { status: 500 }
    );
  }
}
