import { AI_CONFIG, generateAiText } from "@/lib/ai/client";
import { buildReflectionPrompt, MINDWEAVE_SYSTEM_PROMPT } from "@/lib/ai/prompts";

export async function generateReflection(params: {
  entryText: string;
  moodBefore?: string | null;
  moodAfter?: string | null;
  tags?: string[];
  recentEntries?: string[];
}): Promise<string> {
  const prompt = buildReflectionPrompt(params);

  return generateAiText({
    prompt,
    systemInstruction: MINDWEAVE_SYSTEM_PROMPT,
    tier: "fast",
    maxOutputTokens: AI_CONFIG.REFLECTION_MAX_TOKENS,
  });
}
