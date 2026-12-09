-- Only defaults for newly created Global records; existing employee data is preserved.
ALTER TABLE "global"."employees"
 ALTER COLUMN "nationality" SET DEFAULT '',
 ALTER COLUMN "sssEnabled" SET DEFAULT false,
 ALTER COLUMN "philhealthEnabled" SET DEFAULT false,
 ALTER COLUMN "pagibigEnabled" SET DEFAULT false,
 ALTER COLUMN "withholdingTaxEnabled" SET DEFAULT false;
ALTER TABLE "global"."companies" ALTER COLUMN "timezone" SET DEFAULT 'UTC';
ALTER TABLE "global"."work_schedules" ALTER COLUMN "timezone" SET DEFAULT 'UTC';
