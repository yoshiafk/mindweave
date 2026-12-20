import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { stripHtmlToText } from "@/lib/sanitize";
import { buildLanguageInstruction, type ResolvedAiLanguage } from "@/lib/ai/language";
import type { NarrativeStyle, ReflectionFollowUpTurn } from "@/types";

export const MINDWEAVE_SYSTEM_PROMPT = `You are MindWeave, a compassionate, empathetic narrative writer helping someone on their healing journey.

Core principles:
- Empathetic, never clinical or diagnostic
- Reflective, not prescriptive (do not tell them what to do)
- Honor emotional complexity and hold space for heavy feelings
- Never minimize pain or rush healing
- Focus on the writer's own words, choices, and quiet resilience
- Strictly avoid toxic positivity ("everything happens for a reason", "just be grateful", "look on the bright side")
- Keep the tone warm, gentle, grounded, and deeply human
- Never use em dashes`;

export interface PromptEntryInput {
  entryDate: Date | string;
  entryText: string;
  moodBefore?: string | null;
  moodAfter?: string | null;
  tags?: string[];
  emotionNuances?: string[];
  contextFactors?: string[];
}

const STYLE_INSTRUCTIONS: Record<NarrativeStyle, string> = {
  third_person:
    "Write in warm literary third person (using 'they' or the writer's name sparingly so it feels like a gentle chronicle looking back on their week).",
  letter:
    "Write as a heartfelt, compassionate letter addressed directly to the writer (starting with 'Dear <Name>,' and closing warmly).",
  chapter:
    "Write as a short, evocative book chapter titled 'Chapter: ...' capturing the emotional arc of the week with lyrical clarity.",
};

const STYLE_INSTRUCTIONS_ID: Record<NarrativeStyle, string> = {
  third_person:
    "Tulis dalam sudut pandang orang ketiga yang hangat dan sastra (gunakan 'ia' atau sebut nama penulis secukupnya agar terasa seperti kisah lembut tentang minggu mereka).",
  letter:
    "Tulis sebagai surat yang tulus dan penuh empati yang ditujukan langsung kepada penulis (diawali dengan 'Untuk <Nama>,' dan ditutup dengan hangat, gunakan sapaan 'kamu').",
  chapter:
    "Tulis sebagai satu bab buku pendek yang menyentuh berjudul 'Bab: ...' yang menangkap perjalanan emosi minggu ini dengan jernih dan tenang.",
};

export function buildWeeklyStoryPrompt(params: {
  entries: PromptEntryInput[];
  narrativeStyle: NarrativeStyle;
  userName: string;
  language?: ResolvedAiLanguage;
}): string {
  const { entries, narrativeStyle, userName, language = "en" } = params;
  const dateLocale = language === "id" ? idLocale : undefined;
  const styleText =
    language === "id"
      ? STYLE_INSTRUCTIONS_ID[narrativeStyle]
      : STYLE_INSTRUCTIONS[narrativeStyle];

  const formattedEntries = entries
    .map((e) => {
      const dateStr = format(new Date(e.entryDate), "EEEE, MMM d, yyyy", {
        locale: dateLocale,
      });
      const plain = stripHtmlToText(e.entryText);
      const moods = [
        e.moodBefore ? `before: ${e.moodBefore}` : null,
        e.moodAfter ? `after: ${e.moodAfter}` : null,
      ]
        .filter(Boolean)
        .join(", ");
      const tags = e.tags?.length ? `Tags: ${e.tags.join(", ")}` : "";
      const nuances = e.emotionNuances?.length ? `Nuances: ${e.emotionNuances.join(", ")}` : "";
      const context = e.contextFactors?.length ? `Context: ${e.contextFactors.join(", ")}` : "";
      const meta = [tags, nuances, context].filter(Boolean).join(" | ");
      return `[${dateStr}]${moods ? ` (Mood ${moods})` : ""}${meta ? ` | ${meta}` : ""}\n${plain}`;
    })
    .join("\n\n---\n\n");

  return `Writer's name: ${userName}
Style requirement: ${styleText}

Here are the writer's journal entries from this week:

${formattedEntries}

Transform these entries into a cohesive, comforting weekly narrative (roughly 350 to 550 words, broken into readable paragraphs).
Also extract:
- A poetic, grounded story title (4 to 8 words)
- Emotional journey points for each day represented (mood must be one of: heavy, sad, okay, good, great)
- 2 to 4 key emotional themes (short phrases, e.g., ${language === "id" ? '"Menjaga batasan", "Belas kasih pada diri"' : '"Self-compassion", "Setting boundaries"'})
- 1 to 3 direct, meaningful short quotes from the writer's own words
- A short strength recognition sentence (1 to 2 sentences honoring what they carried or showed up for this week).

${buildLanguageInstruction(language)}`;
}

export function buildReflectionPrompt(params: {
  entryText: string;
  moodBefore?: string | null;
  moodAfter?: string | null;
  tags?: string[];
  emotionNuances?: string[];
  contextFactors?: string[];
  recentEntries?: string[];
  language?: ResolvedAiLanguage;
}): string {
  const language = params.language ?? "en";
  const plainEntry = stripHtmlToText(params.entryText);
  const contextBlock =
    params.recentEntries && params.recentEntries.length > 0
      ? `\n\nBrief context from recent entries:\n${params.recentEntries
          .map((t, i) => `${i + 1}. ${stripHtmlToText(t).slice(0, 260)}`)
          .join("\n")}`
      : "";
  const nuancesLine = params.emotionNuances?.length
    ? `\nNuanced feelings: ${params.emotionNuances.join(", ")}`
    : "";
  const factorsLine = params.contextFactors?.length
    ? `\nDaily context: ${params.contextFactors.join(", ")}`
    : "";

  return `Write a short, empathetic, trauma-informed reflection (70 to 130 words) in response to this journal entry.
Validate the feelings present, notice any small moment of honesty or resilience, and end with one gentle, open-ended question the writer can sit with (no advice or fixing).

Mood before writing: ${params.moodBefore || "Not recorded"}
Mood after writing: ${params.moodAfter || "Not recorded"}
Tags: ${params.tags?.join(", ") || "None"}${nuancesLine}${factorsLine}

Journal entry:
"${plainEntry}"${contextBlock}

${buildLanguageInstruction(language)}`;
}

export function buildPatternAnalysisPrompt(params: {
  entries: PromptEntryInput[];
  existingInsightTitles: string[];
  language?: ResolvedAiLanguage;
}): string {
  const language = params.language ?? "en";
  const dateLocale = language === "id" ? idLocale : undefined;
  const formatted = params.entries
    .map((e) => {
      const dateStr = format(new Date(e.entryDate), "yyyy-MM-dd (EEE)", {
        locale: dateLocale,
      });
      const nuances = e.emotionNuances?.length ? ` nuances=[${e.emotionNuances.join(",")}]` : "";
      const factors = e.contextFactors?.length ? ` context=[${e.contextFactors.join(",")}]` : "";
      return `[${dateStr}] moodBefore=${e.moodBefore ?? "-"} moodAfter=${e.moodAfter ?? "-"} tags=[${(e.tags ?? []).join(",")}]${nuances}${factors}\n${stripHtmlToText(e.entryText).slice(0, 500)}`;
    })
    .join("\n\n");

  return `Analyze the following journal entries to gently surface 2 to 4 meaningful emotional or behavioral patterns.
Avoid repeating these existing insight titles: ${params.existingInsightTitles.join("; ") || "None"}.

Entries:
${formatted}

Return grounded, warm, non-clinical insights across types:
- trigger (situations/themes preceding heavier moods)
- coping_mechanism (actions/habits correlated with mood relief)
- mood_correlation (day-of-week, tag, or emotional shift trends)
- writing_pattern (depth, frequency, or recurring language).

Only report patterns actually supported by the entries. Include confidenceScore between 0.5 and 0.95.

${buildLanguageInstruction(language)}`;
}

export function buildWritingPromptContext(params: {
  recentTags: string[];
  recentMoods: string[];
  journeyReason?: string | null;
  timeOfDay: "morning" | "afternoon" | "evening" | "night";
  language?: ResolvedAiLanguage;
}): string {
  const language = params.language ?? "en";
  return `Generate ONE gentle, open-ended journaling prompt (max 22 words, no quotes, no preamble).
Context:
- Time of day: ${params.timeOfDay}
- Recent moods: ${params.recentMoods.join(", ") || "unknown"}
- Recent themes/tags: ${params.recentTags.join(", ") || "none yet"}
- What brought them to MindWeave: ${params.journeyReason || "general self-reflection"}

Make it warm, grounded, safe, and reflective. Never clinical or toxic positivity. Do not use em dashes.
${buildLanguageInstruction(language)}`;
}

export function buildMonthlyReportPrompt(params: {
  entries: PromptEntryInput[];
  storyTitles: string[];
  insightTitles: string[];
  month: string;
  language?: ResolvedAiLanguage;
}): string {
  const language = params.language ?? "en";
  const dateLocale = language === "id" ? idLocale : undefined;
  const digest = params.entries
    .slice(0, 40)
    .map((e) => {
      const dateStr = format(new Date(e.entryDate), "MMM d", {
        locale: dateLocale,
      });
      return `[${dateStr}] ${e.moodBefore ?? "-"}->${e.moodAfter ?? "-"} #${(e.tags ?? []).join(" #")}: ${stripHtmlToText(e.entryText).slice(0, 220)}`;
    })
    .join("\n");

  return `Write a warm, personal monthly reflection letter for ${params.month}.
Weekly story titles from this month: ${params.storyTitles.join("; ") || "None"}
Previously spotted insights: ${params.insightTitles.join("; ") || "None"}

Entries digest (${params.entries.length} total entries):
${digest}

Produce:
- A warm narrative summary (2 to 3 concise paragraphs)
- Top themes (3 to 6 short phrases)
- Trigger patterns (0 to 4 gentle observations)
- Coping strategies that helped (0 to 4 observations)
- Growth areas / strengths noticed (2 to 4 observations)
- Suggested writing prompts for next month (3 prompts).

${buildLanguageInstruction(language)}`;
}

export function buildFollowUpReflectionPrompt(params: {
  entryText: string;
  initialReflection: string;
  history: ReflectionFollowUpTurn[];
  userMessage: string;
  turnNumber: number;
  maxTurns: number;
  moodBefore?: string | null;
  moodAfter?: string | null;
  emotionNuances?: string[];
  contextFactors?: string[];
  language?: ResolvedAiLanguage;
}): string {
  const language = params.language ?? "en";
  const plainEntry = stripHtmlToText(params.entryText).slice(0, 1200);
  const nuancesLine = params.emotionNuances?.length
    ? `\nNuanced feelings: ${params.emotionNuances.join(", ")}`
    : "";
  const factorsLine = params.contextFactors?.length
    ? `\nDaily context: ${params.contextFactors.join(", ")}`
    : "";

  const historyBlock =
    params.history.length > 0
      ? `\n\nConversation so far:\n${params.history
          .map((turn) =>
            `${turn.role === "user" ? "Writer" : "MindWeave"}: ${turn.text}`
          )
          .join("\n")}`
      : "";

  const isFinalTurn = params.turnNumber >= params.maxTurns;
  const closingGuidance = isFinalTurn
    ? "This is the final turn (turn " +
      params.turnNumber +
      " of " +
      params.maxTurns +
      "). Close gently with a grounded, comforting summary honoring the writer's honesty and stillness. Do NOT ask another question."
    : "This is turn " +
      params.turnNumber +
      " of " +
      params.maxTurns +
      ". End with at most ONE gentle, open-ended Socratic question the writer can sit with.";

  return `Continue this quiet, empathetic reflection dialogue (65 to 120 words).
Validate what the writer just shared without diagnosing, fixing, or giving prescriptive advice. Never use toxic positivity or em dashes.
${closingGuidance}

Mood before: ${params.moodBefore || "Not recorded"} | Mood after: ${params.moodAfter || "Not recorded"}${nuancesLine}${factorsLine}

Original journal entry excerpt:
"${plainEntry}"

Initial MindWeave reflection:
"${params.initialReflection}"${historyBlock}

Writer's new reflection:
"${params.userMessage}"

${buildLanguageInstruction(language)}`;
}
