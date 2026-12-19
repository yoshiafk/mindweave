import { z } from "zod";
import { AI_CONFIG, generateAiJson } from "@/lib/ai/client";
import { resolveAiLanguage } from "@/lib/ai/language";
import {
  buildWeeklyStoryPrompt,
  MINDWEAVE_SYSTEM_PROMPT,
  type PromptEntryInput,
} from "@/lib/ai/prompts";
import type { NarrativeStyle } from "@/types";

const weeklyStoryOutputSchema = z.object({
  title: z.string().min(2).max(120),
  content: z.string().min(50),
  emotionalJourney: z
    .array(
      z.object({
        day: z.string(),
        mood: z.enum(["heavy", "sad", "okay", "good", "great"]),
      })
    )
    .min(1)
    .max(7),
  themes: z.array(z.string()).min(1).max(6),
  quotes: z.array(z.string()).max(4),
  strengthRecognition: z.string().min(10),
});

const weeklyStoryJsonSchema: Record<string, unknown> = {
  type: "object",
  properties: {
    title: { type: "string", description: "Poetic, grounded story title (4-8 words)." },
    content: { type: "string", description: "Cohesive weekly narrative broken into paragraphs." },
    emotionalJourney: {
      type: "array",
      items: {
        type: "object",
        properties: {
          day: { type: "string" },
          mood: { type: "string", enum: ["heavy", "sad", "okay", "good", "great"] },
        },
        required: ["day", "mood"],
      },
    },
    themes: { type: "array", items: { type: "string" } },
    quotes: { type: "array", items: { type: "string" } },
    strengthRecognition: { type: "string" },
  },
  required: ["title", "content", "emotionalJourney", "themes", "quotes", "strengthRecognition"],
};

export type GeneratedWeeklyStory = z.infer<typeof weeklyStoryOutputSchema> & {
  processingTimeMs: number;
};

export async function generateWeeklyStory(params: {
  entries: PromptEntryInput[];
  narrativeStyle: NarrativeStyle;
  userName: string;
  preferredLanguage?: string | null;
}): Promise<GeneratedWeeklyStory> {
  if (params.entries.length < 2) {
    throw new Error("At least 2 journal entries are required to generate a weekly story.");
  }

  const start = Date.now();
  const language = resolveAiLanguage(
    params.preferredLanguage,
    params.entries.map((e) => e.entryText)
  );
  const prompt = buildWeeklyStoryPrompt({ ...params, language });

  const output = await generateAiJson({
    prompt,
    systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
    tier: "quality",
    maxOutputTokens: AI_CONFIG.STORY_MAX_TOKENS,
    jsonSchema: weeklyStoryJsonSchema,
    schema: weeklyStoryOutputSchema,
  });

  const processingTimeMs = Date.now() - start;

  return {
    ...output,
    processingTimeMs,
  };
}
