import { z } from "zod";
import { AI_CONFIG, generateAiJson } from "@/lib/ai/client";
import { resolveAiLanguage } from "@/lib/ai/language";
import {
  buildMonthlyReportPrompt,
  MINDWEAVE_SYSTEM_PROMPT,
  type PromptEntryInput,
} from "@/lib/ai/prompts";
import { MOOD_SCORES, type Mood } from "@/types";

const monthlyReportSchema = z.object({
  summary: z.string().min(30),
  topThemes: z.array(z.string()).max(6),
  triggerPatterns: z.array(z.string()).max(4),
  copingStrategies: z.array(z.string()).max(4),
  growthAreas: z.array(z.string()).max(4),
  suggestedPrompts: z.array(z.string()).max(3),
});

const monthlyReportJsonSchema: Record<string, unknown> = {
  type: "object",
  properties: {
    summary: { type: "string" },
    topThemes: { type: "array", items: { type: "string" } },
    triggerPatterns: { type: "array", items: { type: "string" } },
    copingStrategies: { type: "array", items: { type: "string" } },
    growthAreas: { type: "array", items: { type: "string" } },
    suggestedPrompts: { type: "array", items: { type: "string" } },
  },
  required: [
    "summary",
    "topThemes",
    "triggerPatterns",
    "copingStrategies",
    "growthAreas",
    "suggestedPrompts",
  ],
};

export interface MonthlyReportResult {
  month: string;
  summary: string;
  writingStats: { totalEntries: number; totalWords: number; avgPerEntry: number };
  avgMoodScore: number | null;
  topThemes: string[];
  triggerPatterns: string[];
  copingStrategies: string[];
  growthAreas: string[];
  suggestedPrompts: string[];
}

export async function generateMonthlyReport(params: {
  entries: (PromptEntryInput & { wordCount?: number | null })[];
  storyTitles: string[];
  insightTitles: string[];
  month: string;
  preferredLanguage?: string | null;
}): Promise<MonthlyReportResult> {
  const totalEntries = params.entries.length;
  const totalWords = params.entries.reduce((s, e) => s + (e.wordCount ?? 0), 0);
  const scoredMoods = params.entries
    .map((e) => (e.moodBefore ? MOOD_SCORES[e.moodBefore as Mood] : undefined))
    .filter((v): v is number => typeof v === "number");
  const avgMoodScore =
    scoredMoods.length > 0
      ? Number((scoredMoods.reduce((a, b) => a + b, 0) / scoredMoods.length).toFixed(2))
      : null;

  const language = resolveAiLanguage(
    params.preferredLanguage,
    params.entries.map((e) => e.entryText)
  );
  const prompt = buildMonthlyReportPrompt({ ...params, language });

  const output = await generateAiJson({
    prompt,
    systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
    tier: "quality",
    maxOutputTokens: AI_CONFIG.REPORT_MAX_TOKENS,
    jsonSchema: monthlyReportJsonSchema,
    schema: monthlyReportSchema,
  });

  return {
    month: params.month,
    writingStats: {
      totalEntries,
      totalWords,
      avgPerEntry: totalEntries > 0 ? Math.round(totalWords / totalEntries) : 0,
    },
    avgMoodScore,
    ...output,
  };
}
