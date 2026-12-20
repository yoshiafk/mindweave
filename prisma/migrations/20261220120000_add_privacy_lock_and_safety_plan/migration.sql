ALTER TABLE "user_preferences"
  ADD COLUMN IF NOT EXISTS "pin_hash" TEXT,
  ADD COLUMN IF NOT EXISTS "pin_lock_timeout_minutes" INTEGER NOT NULL DEFAULT 5,
  ADD COLUMN IF NOT EXISTS "safety_plan" JSONB;
