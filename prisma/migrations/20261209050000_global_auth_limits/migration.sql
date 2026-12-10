CREATE TABLE "global"."auth_rate_limits" (
  "key" TEXT PRIMARY KEY,
  "windowStart" TIMESTAMPTZ NOT NULL,
  "attempts" INTEGER NOT NULL CHECK ("attempts" > 0),
  "expiresAt" TIMESTAMPTZ NOT NULL
);
CREATE INDEX ON "global"."auth_rate_limits" ("expiresAt");
REVOKE ALL ON "global"."auth_rate_limits" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON "global"."auth_rate_limits" TO onclock_global_app;
