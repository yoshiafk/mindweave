import { z } from "zod";
import { AI_LEVELS, JOURNAL_LANGUAGES, NARRATIVE_STYLES, PIN_LOCK_TIMEOUTS } from "@/types";

export const WEEKDAYS = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

export const safetyPlanContactSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(80),
  relation: z.string().trim().max(60).default(""),
  phone: z.string().trim().min(1, "Phone or handle is required").max(40),
});

export const safetyPlanSchema = z.object({
  warningSigns: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
  calmingActions: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
  trustedContacts: z.array(safetyPlanContactSchema).max(5).default([]),
  reasonsToStayGrounded: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
});

export const pinValueSchema = z
  .string()
  .regex(/^\d{4,6}$/, "PIN must be 4 to 6 digits");

export const setPinSchema = z.object({
  pin: pinValueSchema,
  currentPin: pinValueSchema.optional(),
  pinLockTimeoutMinutes: z
    .number()
    .int()
    .refine(
      (v) => (PIN_LOCK_TIMEOUTS as readonly number[]).includes(v),
      "Invalid timeout"
    )
    .optional(),
});

export const verifyPinSchema = z.object({
  pin: pinValueSchema,
});

export const disablePinSchema = z
  .object({
    currentPin: pinValueSchema.optional(),
    accountPassword: z.string().min(1).max(200).optional(),
  })
  .refine((data) => Boolean(data.currentPin || data.accountPassword), {
    message: "Provide your current PIN or account password",
  });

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
  pinLockTimeoutMinutes: z
    .number()
    .int()
    .refine(
      (v) => (PIN_LOCK_TIMEOUTS as readonly number[]).includes(v),
      "Invalid timeout"
    )
    .optional(),
  safetyPlan: safetyPlanSchema.nullable().optional(),
});

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
