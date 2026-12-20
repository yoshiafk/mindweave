export type SupportLanguage = "en" | "id";

export interface CrisisHelpline {
  id: string;
  region: "id" | "global";
  name: string;
  description: Record<SupportLanguage, string>;
  phone?: string;
  phoneLabel?: string;
  url?: string;
  urlLabel?: Record<SupportLanguage, string>;
  hours: Record<SupportLanguage, string>;
}

export const CRISIS_HELPLINES: CrisisHelpline[] = [
  {
    id: "sejiwa-119",
    region: "id",
    name: "Layanan SEJIWA (119 ext. 8)",
    description: {
      en: "Indonesia national mental health hotline offering psychological support and referral.",
      id: "Layanan hotline kesehatan jiwa nasional untuk dukungan psikologis awal dan rujukan.",
    },
    phone: "119",
    phoneLabel: "119 ext. 8",
    hours: {
      en: "Call 119 and press 8",
      id: "Telepon 119 lalu tekan 8",
    },
  },
  {
    id: "healing119",
    region: "id",
    name: "Kemenkes Healing119",
    description: {
      en: "Official Indonesian Ministry of Health psychological support directory and chat access.",
      id: "Layanan dukungan psikologis resmi Kementerian Kesehatan RI dengan informasi konseling.",
    },
    url: "https://healing119.id",
    urlLabel: {
      en: "Visit healing119.id",
      id: "Buka healing119.id",
    },
    hours: {
      en: "Online directory and support",
      id: "Layanan dan direktori daring",
    },
  },
  {
    id: "into-the-light",
    region: "id",
    name: "Into The Light Indonesia",
    description: {
      en: "Curated list of verified counseling services and emergency mental health contacts in Indonesia.",
      id: "Daftar layanan konseling dan kontak darurat kesehatan jiwa terverifikasi di Indonesia.",
    },
    url: "https://www.intothelightid.org/tentang-bunuh-diri/hotline-dan-konseling/",
    urlLabel: {
      en: "View counselor list",
      id: "Lihat daftar layanan",
    },
    hours: {
      en: "Updated community resource",
      id: "Referensi komunitas yang diperbarui",
    },
  },
  {
    id: "emergency-id",
    region: "id",
    name: "Emergency / IGD (112)",
    description: {
      en: "If you or someone nearby is in immediate physical danger, contact emergency services or visit the nearest ER.",
      id: "Jika kamu atau orang di dekatmu dalam bahaya fisik segera, hubungi layanan darurat atau IGD terdekat.",
    },
    phone: "112",
    phoneLabel: "112",
    hours: {
      en: "24/7 emergency line",
      id: "Layanan darurat 24 jam",
    },
  },
  {
    id: "lifeline-988",
    region: "global",
    name: "988 Suicide & Crisis Lifeline",
    description: {
      en: "Free, confidential support for people in distress in the United States and Canada.",
      id: "Dukungan gratis dan rahasia bagi siapa pun yang sedang kewalahan di Amerika Serikat dan Kanada.",
    },
    phone: "988",
    phoneLabel: "988",
    hours: {
      en: "24/7 call or text",
      id: "Telepon atau SMS 24 jam",
    },
  },
  {
    id: "find-a-helpline",
    region: "global",
    name: "Find A Helpline",
    description: {
      en: "Free, confidential crisis lines available worldwide, organized by country.",
      id: "Direktori saluran bantuan krisis gratis dan rahasia di seluruh dunia berdasarkan negara.",
    },
    url: "https://findahelpline.com",
    urlLabel: {
      en: "Find local help",
      id: "Cari bantuan terdekat",
    },
    hours: {
      en: "Global directory",
      id: "Direktori global",
    },
  },
];

export interface GroundingStep {
  id: string;
  count: number;
  sense: Record<SupportLanguage, string>;
  prompt: Record<SupportLanguage, string>;
}

export const GROUNDING_STEPS: GroundingStep[] = [
  {
    id: "see",
    count: 5,
    sense: { en: "See", id: "Lihat" },
    prompt: {
      en: "Notice 5 things you can see around you right now.",
      id: "Sebutkan 5 hal yang bisa kamu lihat di sekitarmu saat ini.",
    },
  },
  {
    id: "feel",
    count: 4,
    sense: { en: "Feel", id: "Rasakan" },
    prompt: {
      en: "Notice 4 things you can physically touch or feel.",
      id: "Rasakan 4 tekstur atau sentuhan fisik di dekatmu.",
    },
  },
  {
    id: "hear",
    count: 3,
    sense: { en: "Hear", id: "Dengar" },
    prompt: {
      en: "Listen for 3 distinct sounds in the room or outside.",
      id: "Dengarkan 3 suara berbeda di ruangan atau di luar.",
    },
  },
  {
    id: "smell",
    count: 2,
    sense: { en: "Smell", id: "Cium" },
    prompt: {
      en: "Notice 2 scents in the air around you.",
      id: "Kenali 2 aroma lembut di udara sekitarmu.",
    },
  },
  {
    id: "taste",
    count: 1,
    sense: { en: "Taste", id: "Kecap" },
    prompt: {
      en: "Notice 1 taste in your mouth, or take a slow sip of water.",
      id: "Sadari 1 rasa di mulutmu, atau minum seteguk air perlahan.",
    },
  },
];

export type BreathingPatternId = "box" | "calm_478";

export interface BreathingPhase {
  key: "inhale" | "hold" | "exhale" | "rest";
  label: Record<SupportLanguage, string>;
  seconds: number;
  scale: number;
}

export interface BreathingPattern {
  id: BreathingPatternId;
  name: Record<SupportLanguage, string>;
  summary: Record<SupportLanguage, string>;
  cycleSeconds: number;
  phases: BreathingPhase[];
}

export const BREATHING_PATTERNS: Record<BreathingPatternId, BreathingPattern> = {
  box: {
    id: "box",
    name: { en: "Box Breathing", id: "Napas Kotak" },
    summary: { en: "4-4-4-4 steady rhythm", id: "Ritme stabil 4-4-4-4" },
    cycleSeconds: 16,
    phases: [
      { key: "inhale", label: { en: "Inhale", id: "Tarik napas" }, seconds: 4, scale: 1.28 },
      { key: "hold", label: { en: "Hold", id: "Tahan" }, seconds: 4, scale: 1.28 },
      { key: "exhale", label: { en: "Exhale", id: "Hembuskan" }, seconds: 4, scale: 0.88 },
      { key: "rest", label: { en: "Rest", id: "Jeda" }, seconds: 4, scale: 0.88 },
    ],
  },
  calm_478: {
    id: "calm_478",
    name: { en: "4-7-8 Calm", id: "Napas Tenang 4-7-8" },
    summary: { en: "Longer exhale to settle", id: "Hembusan panjang untuk menenangkan" },
    cycleSeconds: 19,
    phases: [
      { key: "inhale", label: { en: "Inhale", id: "Tarik napas" }, seconds: 4, scale: 1.28 },
      { key: "hold", label: { en: "Hold", id: "Tahan" }, seconds: 7, scale: 1.28 },
      { key: "exhale", label: { en: "Exhale", id: "Hembuskan" }, seconds: 8, scale: 0.86 },
    ],
  },
};

const CRISIS_CUE_PATTERNS: RegExp[] = [
  /\bkill(?:ing)?\s+myself\b/i,
  /\bend(?:ing)?\s+my\s+life\b/i,
  /\bwant(?:s|ed)?\s+to\s+die\b/i,
  /\bdon'?t\s+want\s+to\s+(?:live|be\s+alive|wake\s+up)\b/i,
  /\bsuicid(?:e|al)\b/i,
  /\bhurt(?:ing)?\s+myself\b/i,
  /\bself[\s-]?harm\b/i,
  /\b(?:bunuh\s+diri|mengakhiri\s+hidup|ingin\s+mati|mau\s+mati|pengen\s+mati|menyakiti\s+diri|tidak\s+ingin\s+hidup|gak\s+mau\s+hidup|nggak\s+mau\s+hidup)\b/i,
];

/**
 * Conservative bilingual detector for explicit self-harm or crisis phrases.
 * Used only to gently surface human support resources alongside a response.
 */
export function containsCrisisCue(text: string): boolean {
  if (!text) return false;
  return CRISIS_CUE_PATTERNS.some((pattern) => pattern.test(text));
}
