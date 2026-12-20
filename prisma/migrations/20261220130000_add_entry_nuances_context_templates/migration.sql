ALTER TABLE "journal_entries"
  ADD COLUMN IF NOT EXISTS "emotion_nuances" TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS "context_factors" TEXT[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS "template_used" TEXT;
