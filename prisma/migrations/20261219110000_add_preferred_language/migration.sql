-- AlterTable
ALTER TABLE "user_preferences"
ADD COLUMN IF NOT EXISTS "preferred_language" TEXT NOT NULL DEFAULT 'auto';
