import { z } from "zod";
import { NARRATIVE_STYLES } from "@/types";

export const generateStorySchema = z.object({
  weekStartDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "weekStartDate must be in YYYY-MM-DD format"),
  narrativeStyle: z.enum(NARRATIVE_STYLES).default("third_person"),
});

export type GenerateStoryInput = z.infer<typeof generateStorySchema>;
