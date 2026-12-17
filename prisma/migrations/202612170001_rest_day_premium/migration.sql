ALTER TABLE "public"."employees" ADD COLUMN IF NOT EXISTS "disableRestDayPremium" BOOLEAN NOT NULL DEFAULT false;
