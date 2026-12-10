CREATE TABLE "global"."global_pay_runs" (
 "id" TEXT PRIMARY KEY, "companyId" TEXT NOT NULL REFERENCES "global"."companies"("id") ON DELETE RESTRICT,
 "title" TEXT NOT NULL, "periodStart" DATE NOT NULL, "periodEnd" DATE NOT NULL, "payDate" DATE NOT NULL,
 "frequency" TEXT NOT NULL, "currency" TEXT NOT NULL, "country" TEXT NOT NULL, "timezone" TEXT NOT NULL,
 "status" TEXT NOT NULL DEFAULT 'DRAFT' CHECK ("status" IN ('DRAFT','REVIEW','APPROVED','PAID','VOID')),
 "version" INTEGER NOT NULL DEFAULT 0, "rules" JSONB NOT NULL, "companySnapshot" JSONB NOT NULL,
 "totals" JSONB NOT NULL DEFAULT '{}', "createdBy" TEXT NOT NULL, "approvedBy" TEXT, "approvedAt" TIMESTAMP(3),
 "paidAt" TIMESTAMP(3), "paymentReference" TEXT, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, "updatedAt" TIMESTAMP(3) NOT NULL,
 CHECK ("periodEnd" >= "periodStart")
);
CREATE INDEX "global_pay_runs_companyId_periodStart_idx" ON "global"."global_pay_runs"("companyId","periodStart");
CREATE TABLE "global"."global_pay_entries" (
 "id" TEXT PRIMARY KEY, "runId" TEXT NOT NULL REFERENCES "global"."global_pay_runs"("id") ON DELETE CASCADE,
 "employeeId" TEXT NOT NULL REFERENCES "global"."employees"("id") ON DELETE RESTRICT,
 "snapshot" JSONB NOT NULL, "input" JSONB NOT NULL, "result" JSONB NOT NULL DEFAULT '{}'
);
CREATE UNIQUE INDEX "global_pay_entries_runId_employeeId_key" ON "global"."global_pay_entries"("runId","employeeId");
CREATE INDEX "global_pay_entries_employeeId_idx" ON "global"."global_pay_entries"("employeeId");
GRANT SELECT, INSERT, UPDATE, DELETE ON "global"."global_pay_runs", "global"."global_pay_entries" TO onclock_global_app;
