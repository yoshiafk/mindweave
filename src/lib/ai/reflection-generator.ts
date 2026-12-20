import { AI_CONFIG, generateAiText } from "@/lib/ai/client";
import { resolveAiLanguage } from "@/lib/ai/language";
import { buildReflectionPrompt, MINDWEAVE_SYSTEM_PROMPT } from "@/lib/ai/prompts";

export async function generateReflection(params: {
  entryText: string;
  moodBefore?: string | null;
  moodAfter?: string | null;
  tags?: string[];
  emotionNuances?: string[];
  contextFactors?: string[];
  recentEntries?: string[];
  preferredLanguage?: string | null;
}): Promise<string> {
  const language = resolveAiLanguage(params.preferredLanguage, [
    params.entryText,
    ...(params.recentEntries ?? []),
  ]);
  const prompt = buildReflectionPrompt({ ...params, language });

  return generateAiText({
    prompt,
    systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
    tier: "fast",
    maxOutputTokens: AI_CONFIG.REFLECTION_MAX_TOKENS,
  });
}
