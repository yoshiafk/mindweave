import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { AI_CONFIG, generateAiText, isGeminiConfigured } from "@/lib/ai/client";
import { buildWritingPromptContext, MINDWEAVE_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { checkApiRateLimit } from "@/lib/rate-limit";

const STATIC_PROMPTS = [
  "What is one small thing that felt gentle or steady today?",
  "How does your body feel right now, from your shoulders to your breath?",
  "What are you carrying today that you wish someone would quietly acknowledge?",
  "If your current mood were weather, what would the sky look like?",
  "What boundary helped you protect your peace recently?",
  "What would you tell yourself from a month ago if you could sit beside them?",
  "Describe a place, real or imagined, where your shoulders drop a little.",
  "What are you holding onto that you could set down just for tonight?",
];

function getRandomStatic() {
  return STATIC_PROMPTS[Math.floor(Math.random() * STATIC_PROMPTS.length)];
}

function getTimeOfDay(): "morning" | "afternoon" | "evening" | "night" {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

export async function GET() {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  if (!isGeminiConfigured()) {
    return NextResponse.json({
      success: true,
      data: { prompt: getRandomStatic(), source: "static" },
    });
  }

  const rl = await checkApiRateLimit(`prompts:${userId}`);
  if (rl && !rl.success) {
    return NextResponse.json({
      success: true,
      data: { prompt: getRandomStatic(), source: "static" },
    });
  }

  try {
    const [dbUser, recentEntries] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: { journeyReason: true, preferences: { select: { enableWritingPrompts: true } } },
      }),
      prisma.journalEntry.findMany({
        where: { userId },
        orderBy: { entryDate: "desc" },
        take: 5,
        select: { tags: true, moodBefore: true, moodAfter: true },
      }),
    ]);

    if (dbUser?.preferences?.enableWritingPrompts === false) {
      return NextResponse.json({
        success: true,
        data: { prompt: getRandomStatic(), source: "static" },
      });
    }

    const recentTags = Array.from(new Set(recentEntries.flatMap((e) => e.tags))).slice(0, 6);
    const recentMoods = Array.from(
      new Set(
        recentEntries
          .flatMap((e) => [e.moodBefore, e.moodAfter])
          .filter((m): m is string => Boolean(m))
      )
    );

    const promptText = buildWritingPromptContext({
      recentTags,
      recentMoods,
      journeyReason: dbUser?.journeyReason,
      timeOfDay: getTimeOfDay(),
    });

    const rawPrompt = await generateAiText({
      prompt: promptText,
      systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
      tier: "fast",
      maxOutputTokens: AI_CONFIG.PROMPT_MAX_TOKENS,
    });

    const generated = rawPrompt.trim().replace(/^["']|["']$/g, "");
    return NextResponse.json({
      success: true,
      data: {
        prompt: generated || getRandomStatic(),
        source: generated ? "ai" : "static",
      },
    });
  } catch (error) {
    console.error("GET /api/ai/prompts fallback:", error);
    return NextResponse.json({
      success: true,
      data: { prompt: getRandomStatic(), source: "static" },
    });
  }
}
