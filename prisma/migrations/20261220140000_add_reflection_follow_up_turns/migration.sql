ALTER TABLE "ai_reflections"
  ADD COLUMN IF NOT EXISTS "follow_up_turns" JSONB;
