-- Global only: append-only effective-dated location history. No tax identifiers.
CREATE TABLE "global"."employee_jurisdictions" (
  "id" TEXT PRIMARY KEY,
  "employeeId" TEXT NOT NULL REFERENCES "global"."employees"("id") ON DELETE CASCADE,
  "companyId" TEXT NOT NULL REFERENCES "global"."companies"("id") ON DELETE CASCADE,
  "effectiveFrom" DATE NOT NULL,
  "profile" JSONB NOT NULL,
  "createdBy" TEXT NOT NULL,
  "createdAt" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE ("employeeId", "effectiveFrom")
);
CREATE INDEX ON "global"."employee_jurisdictions" ("companyId", "employeeId", "effectiveFrom");
REVOKE ALL ON "global"."employee_jurisdictions" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT ON "global"."employee_jurisdictions" TO onclock_global_app;
