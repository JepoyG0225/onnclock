ALTER TABLE "global"."employee_documents" ADD COLUMN "fileSize" INTEGER NOT NULL DEFAULT 0 CHECK ("fileSize" >= 0);
