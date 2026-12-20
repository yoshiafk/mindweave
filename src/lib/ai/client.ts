import { GoogleGenAI } from "@google/genai";
import type { z } from "zod";

// Lazy Gemini Interactions API client with token-efficient two-tier model routing.

export const GEMINI_MODELS = {
  fast: process.env.GEMINI_MODEL_FAST?.trim() || "gemini-3.5-flash-lite",
  quality: process.env.GEMINI_MODEL_QUALITY?.trim() || "gemini-3.5-flash-lite",
} as const;

export type AiModelTier = keyof typeof GEMINI_MODELS;

export class AiNotConfiguredError extends Error {
  constructor(message = "AI features are not configured. Please add GEMINI_API_KEY.") {
    super(message);
    this.name = "AiNotConfiguredError";
  }
}

export function isGeminiConfigured(): boolean {
  const key = process.env.GEMINI_API_KEY;
  return Boolean(key && key.trim().length > 0);
}

let cachedClient: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;

function getGenAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new AiNotConfiguredError();
  }
  if (!cachedClient || cachedApiKey !== apiKey) {
    cachedClient = new GoogleGenAI({ apiKey });
    cachedApiKey = apiKey;
  }
  return cachedClient;
}

function resolveThinkingLevel(model: string, tier: AiModelTier): "minimal" | "low" {
  // Gemini 4 models do not support "minimal"; cap them at "low" to save tokens.
  if (tier === "fast" && !model.startsWith("gemini-4")) {
    return "minimal";
  }
  return "low";
}

function extractJsonText(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.startsWith("```")) {
    return trimmed
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/, "")
      .trim();
  }
  return trimmed;
}

/**
 * AI model configuration constants
 */
export const AI_CONFIG = {
  STORY_MAX_TOKENS: 3072,
  REFLECTION_MAX_TOKENS: 384,
  INSIGHT_MAX_TOKENS: 1536,
  PROMPT_MAX_TOKENS: 96,
  REPORT_MAX_TOKENS: 4096,
  TRANSCRIBE_MAX_TOKENS: 2048,
  FOLLOW_UP_MAX_TOKENS: 320,
} as const;

export const ALLOWED_AUDIO_MIME_TYPES = [
  "audio/webm",
  "audio/mp4",
  "audio/mpeg",
  "audio/mp3",
  "audio/ogg",
  "audio/wav",
  "audio/aac",
] as const;

/**
 * Strips MIME parameters (e.g. ";codecs=opus"), maps x-m4a to mp4, and
 * validates against the supported audio allowlist.
 */
export function normalizeAudioMimeType(
  raw: string | null | undefined
): string | null {
  if (!raw) return null;
  const base = raw.split(";")[0]?.trim().toLowerCase();
  if (!base) return null;
  const normalized = base === "audio/x-m4a" ? "audio/mp4" : base;
  return (ALLOWED_AUDIO_MIME_TYPES as readonly string[]).includes(normalized)
    ? normalized
    : null;
}

/**
 * Generates plain text via the Gemini Interactions API.
 * Sets store: false so private journal content is not retained server-side.
 */
export async function generateAiText(params: {
  prompt: string;
  systemInstruction: string;
  tier: AiModelTier;
  maxOutputTokens: number;
}): Promise<string> {
  const ai = getGenAiClient();
  const model = GEMINI_MODELS[params.tier];
  const thinking_level = resolveThinkingLevel(model, params.tier);

  const interaction = await ai.interactions.create({
    model,
    input: params.prompt,
    system_instruction: params.systemInstruction,
    store: false,
    generation_config: {
      thinking_level,
      max_output_tokens: params.maxOutputTokens,
    },
  });

  const text = interaction.output_text?.trim();
  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }
  return text;
}

/**
 * Generates schema-constrained JSON via the Gemini Interactions API and validates it with Zod.
 * Sets store: false so private journal content is not retained server-side.
 */
export async function generateAiJson<T>(params: {
  prompt: string;
  systemInstruction: string;
  tier: AiModelTier;
  maxOutputTokens: number;
  jsonSchema: Record<string, unknown>;
  schema: z.ZodType<T>;
}): Promise<T> {
  const ai = getGenAiClient();
  const model = GEMINI_MODELS[params.tier];
  const thinking_level = resolveThinkingLevel(model, params.tier);

  const interaction = await ai.interactions.create({
    model,
    input: params.prompt,
    system_instruction: params.systemInstruction,
    store: false,
    generation_config: {
      thinking_level,
      max_output_tokens: params.maxOutputTokens,
    },
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: params.jsonSchema,
    },
  });

  const raw = interaction.output_text?.trim();
  if (!raw) {
    throw new Error("Gemini returned an empty structured response.");
  }
  const parsedJson = JSON.parse(extractJsonText(raw));
  return params.schema.parse(parsedJson);
}

/**
 * Transcribes spoken audio into clean journal prose via Gemini Interactions API.
 * Sets store: false so raw private voice recordings are never retained server-side.
 */
export async function transcribeAudioWithAi(params: {
  base64Audio: string;
  mimeType: string;
  preferredLanguage?: string | null;
}): Promise<string> {
  const ai = getGenAiClient();
  const model = GEMINI_MODELS.fast;
  const thinking_level = resolveThinkingLevel(model, "fast");

  const langHint =
    params.preferredLanguage === "id"
      ? "The speaker likely speaks Bahasa Indonesia (may include casual English phrases)."
      : params.preferredLanguage === "en"
        ? "The speaker likely speaks English (may include occasional words from another language)."
        : "Detect whether the speaker is speaking English, Bahasa Indonesia, or mixing both naturally.";

  const prompt = [
    "Transcribe this personal voice journal recording accurately in the exact language spoken.",
    langHint,
    "Gently remove filler stutters (like 'um', 'uh', 'eee', 'anu' when purely hesitation) and organize the speech into clean, readable paragraphs.",
    "Preserve the speaker's authentic wording and tone. Do NOT translate, summarize, add commentary, add preamble, or use em dashes.",
    "If there is no intelligible speech in the audio, respond with an empty string.",
  ].join(" ");

  const interaction = await ai.interactions.create({
    model,
    input: [
      { type: "text", text: prompt },
      {
        type: "audio",
        data: params.base64Audio,
        mime_type: params.mimeType,
      },
    ],
    store: false,
    generation_config: {
      thinking_level,
      max_output_tokens: AI_CONFIG.TRANSCRIBE_MAX_TOKENS,
    },
  });

  return (interaction.output_text ?? "").trim();
}
