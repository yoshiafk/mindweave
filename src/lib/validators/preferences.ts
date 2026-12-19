import { z } from "zod";
import { AI_LEVELS, JOURNAL_LANGUAGES, NARRATIVE_STYLES } from "@/types";

export const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export const updatePreferencesSchema = z.object({
  aiInvolvementLevel: z.enum(AI_LEVELS).optional(),
  enableReflectiveResponses: z.boolean().optional(),
  enablePatternInsights: z.boolean().optional(),
  enableWritingPrompts: z.boolean().optional(),
  notificationDailyReminder: z.boolean().optional(),
  notificationTime: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Time must be in HH:MM format")
    .optional(),
  notificationWeeklyStory: z.boolean().optional(),
  theme: z.enum(["light", "dark", "system"]).optional(),
  textSize: z.enum(["small", "medium", "large"]).optional(),
  weeklyStoryDay: z.enum(WEEKDAYS).optional(),
  narrativeStylePreference: z.enum(NARRATIVE_STYLES).optional(),
  preferredLanguage: z.enum(JOURNAL_LANGUAGES).optional(),
});

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
