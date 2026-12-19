import { z } from "zod";
import { AI_LEVELS, JOURNEY_REASONS } from "@/types";

export const completeOnboardingSchema = z.object({
  aiInvolvementLevel: z.enum(AI_LEVELS).default("moderate"),
  journeyReason: z.enum(JOURNEY_REASONS).optional().nullable(),
});

export type CompleteOnboardingInput = z.infer<typeof completeOnboardingSchema>;
