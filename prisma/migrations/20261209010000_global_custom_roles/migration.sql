CREATE TABLE IF NOT EXISTS "company_custom_roles" (
      "id" TEXT PRIMARY KEY,
      "companyId" TEXT NOT NULL,
      "name" TEXT NOT NULL,
      "baseRole" TEXT NOT NULL,
      "permissions" JSONB NOT NULL DEFAULT '[]'::jsonb,
      "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      UNIQUE ("companyId", "name")
    );
CREATE TABLE IF NOT EXISTS "user_custom_roles" (
      "companyId" TEXT NOT NULL,
      "userId" TEXT NOT NULL,
      "customRoleId" TEXT NOT NULL,
      "createdAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      "updatedAt" TIMESTAMP NOT NULL DEFAULT NOW(),
      PRIMARY KEY ("companyId", "userId")
    );
REVOKE ALL ON "company_custom_roles", "user_custom_roles" FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON "company_custom_roles", "user_custom_roles" TO onclock_global_app;
