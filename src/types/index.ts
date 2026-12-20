// MindWeave shared TypeScript types

// Mood types matching Design Spec Section 3.3
export const MOODS = ["heavy", "sad", "okay", "good", "great"] as const;
export type Mood = (typeof MOODS)[number];

// Mood metadata for UI rendering
export const MOOD_CONFIG: Record<
  Mood,
  { label: string; cssVar: string }
> = {
  heavy: { label: "Heavy", cssVar: "var(--mood-heavy)" },
  sad: { label: "Sad", cssVar: "var(--mood-sad)" },
  okay: { label: "Okay", cssVar: "var(--mood-okay)" },
  good: { label: "Good", cssVar: "var(--mood-good)" },
  great: { label: "Great", cssVar: "var(--mood-great)" },
};

export const MOOD_LABELS_ID: Record<Mood, string> = {
  heavy: "Berat",
  sad: "Sedih",
  okay: "Biasa",
  good: "Baik",
  great: "Lega",
};

// Journal & AI response languages
export const JOURNAL_LANGUAGES = ["auto", "en", "id"] as const;
export type JournalLanguage = (typeof JOURNAL_LANGUAGES)[number];

export const JOURNAL_LANGUAGE_CONFIG: Record<
  JournalLanguage,
  { label: string; shortLabel: string; description: string }
> = {
  auto: {
    label: "Auto (Match writing)",
    shortLabel: "Auto",
    description: "Responds in whichever language you write in (English or Bahasa Indonesia)",
  },
  id: {
    label: "Bahasa Indonesia",
    shortLabel: "ID",
    description: "Jurnal dan respons AI dalam Bahasa Indonesia yang hangat",
  },
  en: {
    label: "English",
    shortLabel: "EN",
    description: "Journal prompts and AI responses in English",
  },
};

// Narrative styles for weekly stories
export const NARRATIVE_STYLES = [
  "third_person",
  "letter",
  "chapter",
] as const;
export type NarrativeStyle = (typeof NARRATIVE_STYLES)[number];

export const NARRATIVE_STYLE_CONFIG: Record<
  NarrativeStyle,
  { label: string; description: string; example: string }
> = {
  third_person: {
    label: "Third Person",
    description: "A narrative told about you",
    example: '"This week, they learned that healing isn\'t linear..."',
  },
  letter: {
    label: "Letter to Yourself",
    description: "A personal letter from your story",
    example: '"Dear you, this week you showed courage when..."',
  },
  chapter: {
    label: "Chapter Format",
    description: "Your week as a book chapter",
    example: '"Chapter 7: The Week of Small Victories"',
  },
};

// Journal tags
export const JOURNAL_TAGS = [
  "anxiety",
  "gratitude",
  "breakthrough",
  "setback",
  "hope",
  "anger",
  "peace",
  "grief",
  "love",
  "fear",
  "growth",
  "reflection",
  "coping",
  "walking",
] as const;
export type JournalTag = (typeof JOURNAL_TAGS)[number];

export const JOURNAL_TAG_LABELS_ID: Record<JournalTag, string> = {
  anxiety: "cemas",
  gratitude: "syukur",
  breakthrough: "titik balik",
  setback: "hambatan",
  hope: "harapan",
  anger: "marah",
  peace: "tenang",
  grief: "duka",
  love: "cinta",
  fear: "takut",
  growth: "bertumbuh",
  reflection: "refleksi",
  coping: "meredakan",
  walking: "jalan santai",
};

// Subscription tiers
export const SUBSCRIPTION_TIERS = ["free", "premium", "master"] as const;
export type SubscriptionTier = (typeof SUBSCRIPTION_TIERS)[number];

// AI involvement levels
export const AI_LEVELS = ["full", "moderate", "minimal"] as const;
export type AiLevel = (typeof AI_LEVELS)[number];

export const AI_LEVEL_CONFIG: Record<
  AiLevel,
  { label: string; description: string; recommended?: boolean }
> = {
  full: {
    label: "Full",
    description: "Stories, entry reflections, and emotional patterns",
  },
  moderate: {
    label: "Moderate",
    description: "Weekly stories only (recommended)",
    recommended: true,
  },
  minimal: {
    label: "Minimal",
    description: "Private writing only, all guidance turned off",
  },
};

// Journey reasons (onboarding)
export const JOURNEY_REASONS = [
  "heartbreak",
  "grief",
  "anxiety",
  "life_transition",
  "just_journal",
  "prefer_not_say",
] as const;
export type JourneyReason = (typeof JOURNEY_REASONS)[number];

export const JOURNEY_REASON_CONFIG: Record<
  JourneyReason,
  { label: string }
> = {
  heartbreak: { label: "Heartbreak or relationship" },
  grief: { label: "Grief or loss" },
  anxiety: { label: "Anxiety or stress" },
  life_transition: { label: "Life transition" },
  just_journal: { label: "Just want to journal" },
  prefer_not_say: { label: "Prefer not to say" },
};

// ============================================
// AI Reflection & Journal Entry Types
// ============================================

export const MAX_REFLECTION_FOLLOW_UP_TURNS = 3;

export interface ReflectionFollowUpTurn {
  role: "user" | "assistant";
  text: string;
  createdAt: string;
  suggestSupport?: boolean;
}

export interface AiReflection {
  id: number;
  entryId: number;
  userId: number;
  reflectionText: string;
  reflectionType: string;
  followUpTurns?: ReflectionFollowUpTurn[] | null;
  isRead: boolean;
  createdAt: string | Date;
}

export interface JournalEntry {
  id: number;
  userId: number;
  entryDate: string | Date;
  entryText: string;
  moodBefore?: Mood | string | null;
  moodAfter?: Mood | string | null;
  tags: string[];
  emotionNuances?: string[];
  contextFactors?: string[];
  templateUsed?: string | null;
  wordCount?: number | null;
  isVoiceTranscription: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
  reflections?: AiReflection[];
}

// ============================================
// Preferences, Stories, Insights & Milestones
// ============================================

export type TextSize = "small" | "medium" | "large";
export type ThemePreference = "light" | "dark" | "system";
export type Weekday =
  | "sunday"
  | "monday"
  | "tuesday"
  | "wednesday"
  | "thursday"
  | "friday"
  | "saturday";

export const PIN_LOCK_TIMEOUTS = [0, 1, 5, 15] as const;
export type PinLockTimeout = (typeof PIN_LOCK_TIMEOUTS)[number];

export interface SafetyPlanContact {
  name: string;
  relation: string;
  phone: string;
}

export interface SafetyPlanData {
  warningSigns: string[];
  calmingActions: string[];
  trustedContacts: SafetyPlanContact[];
  reasonsToStayGrounded: string[];
}

export interface UserPreferencesData {
  id?: number;
  userId?: number;
  aiInvolvementLevel: AiLevel;
  enableReflectiveResponses: boolean;
  enablePatternInsights: boolean;
  enableWritingPrompts: boolean;
  notificationDailyReminder: boolean;
  notificationTime: string;
  notificationWeeklyStory: boolean;
  theme: ThemePreference;
  textSize: TextSize;
  weeklyStoryDay: Weekday;
  narrativeStylePreference: NarrativeStyle;
  preferredLanguage?: JournalLanguage;
  hasPinLock?: boolean;
  pinLockTimeoutMinutes?: number;
  safetyPlan?: SafetyPlanData | null;
}

export interface EmotionalJourneyPoint {
  day: string;
  date?: string;
  mood: Mood | string;
}

export interface WeeklyStorySummary {
  id: number;
  weekStartDate: string | Date;
  weekEndDate: string | Date;
  storyTitle: string | null;
  preview: string;
  narrativeStyle: NarrativeStyle | string;
  keyThemes: string[];
  entryCount: number | null;
  isFavorited: boolean;
  emotionalJourney?: EmotionalJourneyPoint[] | null;
  createdAt: string | Date;
}

export interface WeeklyStoryDetail extends Omit<WeeklyStorySummary, "preview"> {
  userId: number;
  storyContent: string;
  highlightedQuotes: string[];
  strengthRecognition: string | null;
  aiProcessingTime: number | null;
}

export type InsightType =
  | "trigger"
  | "coping_mechanism"
  | "mood_correlation"
  | "writing_pattern";

export interface PatternInsightItem {
  id: number;
  insightType: InsightType | string | null;
  insightTitle: string | null;
  insightDescription: string | null;
  supportingData: Record<string, unknown> | null;
  dateRangeStart: string | Date | null;
  dateRangeEnd: string | Date | null;
  confidenceScore: number | string | null;
  isAcknowledged: boolean;
  createdAt: string | Date;
}

export interface MilestoneItem {
  id: number;
  milestoneType: string;
  milestoneTitle: string | null;
  milestoneDescription: string | null;
  achievedAt: string | Date;
  isViewed: boolean;
}

export const MOOD_SCORES: Record<Mood, number> = {
  heavy: 1,
  sad: 2,
  okay: 3,
  good: 4,
  great: 5,
};


