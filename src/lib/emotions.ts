import type { Mood } from "@/types";

export interface LocalizedOption {
  id: string;
  label: { en: string; id: string };
}

export const EMOTION_NUANCES_BY_MOOD: Record<Mood, LocalizedOption[]> = {
  heavy: [
    { id: "overwhelmed", label: { en: "Overwhelmed", id: "Kewalahan" } },
    { id: "drained", label: { en: "Drained", id: "Lelah batin" } },
    { id: "anxious", label: { en: "Anxious", id: "Cemas" } },
    { id: "numb", label: { en: "Numb", id: "Hampa" } },
    { id: "stuck", label: { en: "Stuck", id: "Terjebak" } },
    { id: "irritable", label: { en: "Irritable", id: "Mudah kesal" } },
  ],
  sad: [
    { id: "lonely", label: { en: "Lonely", id: "Kesepian" } },
    { id: "hurt", label: { en: "Hurt", id: "Terluka" } },
    { id: "disappointed", label: { en: "Disappointed", id: "Kecewa" } },
    { id: "nostalgic", label: { en: "Nostalgic", id: "Rindu" } },
    { id: "tender", label: { en: "Tender", id: "Sensitif" } },
    { id: "exhausted", label: { en: "Exhausted", id: "Kelelahan" } },
  ],
  okay: [
    { id: "calm", label: { en: "Calm", id: "Tenang" } },
    { id: "steady", label: { en: "Steady", id: "Stabil" } },
    { id: "restless", label: { en: "Restless", id: "Gelisah" } },
    { id: "reflective", label: { en: "Reflective", id: "Reflektif" } },
    { id: "uncertain", label: { en: "Uncertain", id: "Ragu" } },
    { id: "tired", label: { en: "Tired", id: "Mengantuk" } },
  ],
  good: [
    { id: "hopeful", label: { en: "Hopeful", id: "Penuh harap" } },
    { id: "relieved", label: { en: "Relieved", id: "Lega" } },
    { id: "grateful", label: { en: "Grateful", id: "Bersyukur" } },
    { id: "grounded", label: { en: "Grounded", id: "Membumi" } },
    { id: "warm", label: { en: "Warm", id: "Hangat" } },
    { id: "focused", label: { en: "Focused", id: "Fokus" } },
  ],
  great: [
    { id: "peaceful", label: { en: "Peaceful", id: "Damai" } },
    { id: "energized", label: { en: "Energized", id: "Berenergi" } },
    { id: "proud", label: { en: "Proud", id: "Bangga" } },
    { id: "light", label: { en: "Light", id: "Ringan" } },
    { id: "inspired", label: { en: "Inspired", id: "Terinspirasi" } },
    { id: "connected", label: { en: "Connected", id: "Terhubung" } },
  ],
};

export const DAILY_CONTEXT_FACTORS: LocalizedOption[] = [
  { id: "poor_sleep", label: { en: "Poor sleep", id: "Kurang tidur" } },
  { id: "good_sleep", label: { en: "Good sleep", id: "Tidur nyenyak" } },
  { id: "work_study", label: { en: "Work / Study", id: "Kerja / Kuliah" } },
  { id: "family_partner", label: { en: "Family / Partner", id: "Keluarga / Pasangan" } },
  { id: "friends_social", label: { en: "Friends / Social", id: "Teman / Sosial" } },
  { id: "moved_body", label: { en: "Moved body", id: "Olahraga" } },
  { id: "rested", label: { en: "Rested", id: "Istirahat cukup" } },
  { id: "overstimulated", label: { en: "Overstimulated", id: "Terlalu banyak stimulasi" } },
  { id: "outdoors", label: { en: "Time outdoors", id: "Di luar ruangan" } },
  { id: "skipped_meals", label: { en: "Skipped meals", id: "Telat makan" } },
];

const NUANCE_MAP = new Map<string, { en: string; id: string }>(
  Object.values(EMOTION_NUANCES_BY_MOOD)
    .flat()
    .map((item) => [item.id, item.label])
);

const CONTEXT_MAP = new Map<string, { en: string; id: string }>(
  DAILY_CONTEXT_FACTORS.map((item) => [item.id, item.label])
);

export function getEmotionNuanceLabel(id: string, lang: "en" | "id" = "en"): string {
  return NUANCE_MAP.get(id)?.[lang] ?? id.replace(/_/g, " ");
}

export function getContextFactorLabel(id: string, lang: "en" | "id" = "en"): string {
  return CONTEXT_MAP.get(id)?.[lang] ?? id.replace(/_/g, " ");
}
