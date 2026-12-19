import { NextResponse, type NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-helpers";
import { AI_CONFIG, generateAiText, isGeminiConfigured } from "@/lib/ai/client";
import {
  STATIC_PROMPTS_EN,
  STATIC_PROMPTS_ID,
  resolveAiLanguage,
  type ResolvedAiLanguage,
} from "@/lib/ai/language";
import { buildWritingPromptContext, MINDWEAVE_SYSTEM_PROMPT } from "@/lib/ai/prompts";
import { checkApiRateLimit } from "@/lib/rate-limit";

function getRandomStatic(lang: ResolvedAiLanguage) {
  const pool = lang === "id" ? STATIC_PROMPTS_ID : STATIC_PROMPTS_EN;
  return pool[Math.floor(Math.random() * pool.length)];
}

function getTimeOfDay(): "morning" | "afternoon" | "evening" | "night" {
  const hour = new Date().getHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  if (hour < 21) return "evening";
  return "night";
}

export async function GET(req: NextRequest) {
  const authResult = await requireAuth();
  if ("error" in authResult) return authResult.error;
  const userId = parseInt(authResult.user.id, 10);

  const { searchParams } = new URL(req.url);
  const langParam = searchParams.get("lang");
  const explicitLang =
    langParam === "id" || langParam === "en" || langParam === "auto"
      ? langParam
      : null;

  try {
    const [dbUser, recentEntries] = await Promise.all([
      prisma.user.findUnique({
        where: { id: userId },
        select: {
          journeyReason: true,
          preferences: {
            select: {
              enableWritingPrompts: true,
              preferredLanguage: true,
            },
          },
        },
      }),
      prisma.journalEntry.findMany({
        where: { userId },
        orderBy: { entryDate: "desc" },
        take: 5,
        select: { entryText: true, tags: true, moodBefore: true, moodAfter: true },
      }),
    ]);

    const effectivePref = explicitLang ?? dbUser?.preferences?.preferredLanguage ?? "auto";
    const resolvedLang = resolveAiLanguage(
      effectivePref,
      recentEntries.slice(0, 3).map((e) => e.entryText)
    );

    if (
      !isGeminiConfigured() ||
      dbUser?.preferences?.enableWritingPrompts === false
    ) {
      return NextResponse.json({
        success: true,
        data: { prompt: getRandomStatic(resolvedLang), source: "static", language: resolvedLang },
      });
    }

    const rl = await checkApiRateLimit(`prompts:${userId}`);
    if (rl && !rl.success) {
      return NextResponse.json({
        success: true,
        data: { prompt: getRandomStatic(resolvedLang), source: "static", language: resolvedLang },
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
      language: resolvedLang,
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
        prompt: generated || getRandomStatic(resolvedLang),
        source: generated ? "ai" : "static",
        language: resolvedLang,
      },
    });
  } catch (error) {
    console.error("GET /api/ai/prompts fallback:", error);
    const fallbackLang: ResolvedAiLanguage = explicitLang === "id" ? "id" : "en";
    return NextResponse.json({
      success: true,
      data: { prompt: getRandomStatic(fallbackLang), source: "static", language: fallbackLang },
    });
  }
}
