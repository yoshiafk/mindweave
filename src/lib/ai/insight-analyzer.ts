import { z } from "zod";
import { AI_CONFIG, generateAiJson } from "@/lib/ai/client";
import { resolveAiLanguage } from "@/lib/ai/language";
import {
  buildPatternAnalysisPrompt,
  MINDWEAVE_SYSTEM_PROMPT,
  type PromptEntryInput,
} from "@/lib/ai/prompts";

const insightOutputSchema = z.object({
  insights: z
    .array(
      z.object({
        type: z.enum([
          "trigger",
          "coping_mechanism",
          "mood_correlation",
          "writing_pattern",
        ]),
        title: z.string().min(3).max(100),
        description: z.string().min(10).max(500),
        supportingData: z.object({
          occurrences: z.number().int().min(1).optional(),
          evidence: z.string().optional(),
        }),
        confidenceScore: z.number().min(0.4).max(0.99),
      })
    )
    .max(5),
});

const insightJsonSchema: Record<string, unknown> = {
  type: "object",
  properties: {
    insights: {
      type: "array",
      items: {
        type: "object",
        properties: {
          type: {
            type: "string",
            enum: ["trigger", "coping_mechanism", "mood_correlation", "writing_pattern"],
          },
          title: { type: "string" },
          description: { type: "string" },
          supportingData: {
            type: "object",
            properties: {
              occurrences: { type: "integer" },
              evidence: { type: "string" },
            },
          },
          confidenceScore: { type: "number" },
        },
        required: ["type", "title", "description", "supportingData", "confidenceScore"],
      },
    },
  },
  required: ["insights"],
};

export type GeneratedInsight = z.infer<typeof insightOutputSchema>["insights"][number];

export async function analyzePatterns(params: {
  entries: PromptEntryInput[];
  existingInsightTitles: string[];
  preferredLanguage?: string | null;
}): Promise<{ insights: GeneratedInsight[] }> {
  const language = resolveAiLanguage(
    params.preferredLanguage,
    params.entries.map((e) => e.entryText)
  );
  const prompt = buildPatternAnalysisPrompt({ ...params, language });

  return generateAiJson({
    prompt,
    systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
    tier: "quality",
    maxOutputTokens: AI_CONFIG.INSIGHT_MAX_TOKENS,
    jsonSchema: insightJsonSchema,
    schema: insightOutputSchema,
  });
}
