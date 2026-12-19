import { stripHtmlToText } from "@/lib/sanitize";

export type ResolvedAiLanguage = "en" | "id";

const INDONESIAN_SIGNAL_WORDS = new Set([
  "yang",
  "dan",
  "aku",
  "saya",
  "kamu",
  "tidak",
  "gak",
  "nggak",
  "ga",
  "hari",
  "ini",
  "rasa",
  "rasanya",
  "merasa",
  "capek",
  "lelah",
  "sedih",
  "senang",
  "tenang",
  "banget",
  "tapi",
  "kalau",
  "karena",
  "untuk",
  "dengan",
  "sudah",
  "udah",
  "belum",
  "bisa",
  "mau",
  "ingin",
  "hati",
  "pikiran",
  "malam",
  "pagi",
  "siang",
  "sore",
  "kerja",
  "rumah",
  "tidur",
  "jalan",
  "teman",
  "keluarga",
  "syukur",
  "bersyukur",
  "cemas",
  "takut",
  "marah",
  "kecewa",
  "bingung",
  "sendiri",
  "butuh",
  "harus",
  "mungkin",
  "lagi",
  "baru",
  "masih",
  "jadi",
  "sama",
  "dari",
  "itu",
  "apa",
  "kenapa",
  "bagaimana",
  "gimana",
  "namun",
  "seperti",
  "sangat",
  "terasa",
  "semua",
  "orang",
  "hidup",
  "waktu",
  "sendirian",
  "pelan",
  "berat",
  "lega",
  "bahagia",
  "menangis",
  "berhasil",
  "mencoba",
]);

export const STATIC_PROMPTS_EN = [
  "What is one small thing that felt gentle or steady today?",
  "How does your body feel right now, from your shoulders to your breath?",
  "What are you carrying today that you wish someone would quietly acknowledge?",
  "If your current mood were weather, what would the sky look like?",
  "What boundary helped you protect your peace recently?",
  "What would you tell yourself from a month ago if you could sit beside them?",
  "Describe a place, real or imagined, where your shoulders drop a little.",
  "What are you holding onto that you could set down just for tonight?",
];

export const STATIC_PROMPTS_ID = [
  "Hal kecil apa hari ini yang terasa tenang atau cukup menopangmu?",
  "Bagaimana rasanya tubuhmu saat ini, dari bahu hingga napasmu?",
  "Beban apa yang sedang kamu bawa hari ini dan ingin kamu akui dengan jujur?",
  "Jika perasaanmu saat ini adalah cuaca, seperti apa langitnya?",
  "Batasan apa yang belakangan ini membantu menjaga ketenanganmu?",
  "Apa yang ingin kamu katakan pada dirimu sebulan lalu jika bisa duduk di sampingnya?",
  "Ceritakan satu tempat, nyata atau bayangan, di mana bahumu bisa sedikit rileks.",
  "Hal apa yang sedang kamu genggam erat dan boleh kamu letakkan sebentar malam ini?",
];

/**
 * Detects whether a collection of journal entries is written primarily in Bahasa Indonesia.
 */
export function detectJournalLanguage(texts: string[]): ResolvedAiLanguage {
  const combined = texts
    .map((t) => stripHtmlToText(t || ""))
    .join(" ")
    .toLowerCase();

  if (!combined) return "en";

  const tokens = combined
    .split(/[^a-z-]+/)
    .flatMap((token) => (token.includes("-") ? token.split("-") : [token]))
    .filter((token) => token.length >= 2);

  if (tokens.length === 0) return "en";

  let idHits = 0;
  for (const token of tokens) {
    if (INDONESIAN_SIGNAL_WORDS.has(token)) idHits++;
  }

  const ratio = idHits / tokens.length;
  if (idHits >= 4 || (idHits >= 2 && ratio >= 0.1)) {
    return "id";
  }

  return "en";
}

/**
 * Resolves the target AI language from user preference ("auto" | "en" | "id")
 * and optional journal text samples.
 */
export function resolveAiLanguage(
  preference: string | null | undefined,
  sampleTexts: string[] = []
): ResolvedAiLanguage {
  if (preference === "id") return "id";
  if (preference === "en") return "en";
  return detectJournalLanguage(sampleTexts);
}

/**
 * Returns strict language instructions appended to AI prompts while preserving
 * English JSON keys and enum literals required by Zod output validators.
 */
export function buildLanguageInstruction(language: ResolvedAiLanguage): string {
  if (language === "id") {
    return [
      "Language requirement: Write the entire human-readable response in natural, warm, empathetic Bahasa Indonesia.",
      "Use gentle everyday Indonesian ('kamu' when addressing the writer directly instead of stiff 'Anda', or 'ia' / the writer's name in third-person narratives).",
      "Strictly avoid toxic positivity such as 'semua ada hikmahnya', 'banyak-banyak bersyukur saja', or 'jangan sedih'.",
      "Never use em dashes.",
      "If returning JSON, keep all JSON object keys and schema enum values (such as mood: heavy|sad|okay|good|great and type: trigger|coping_mechanism|mood_correlation|writing_pattern) strictly in English.",
    ].join(" ");
  }

  return "Language requirement: Write the entire human-readable response in warm, natural English. Never use em dashes.";
}
