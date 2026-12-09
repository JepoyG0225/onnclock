# OnClock Global: US and Netherlands

Status: foundation only, not ready for live payroll. Reviewed 2026-12-09.
Separate working tree: C:/DEV/onclock-global-us. Branch: global/us-first (historical name; scope is now Global).
Philippine customer tables and records remain unchanged. The shared Supabase project now contains an isolated global schema with a dedicated restricted application login.

## Architecture
Use separate Global hosting, storage, authentication secrets and billing configuration. The user selected the existing Supabase project with a separate global PostgreSQL schema and restricted runtime role. Share reusable UI and HR components through controlled source changes. Never copy the Philippine production environment. Global build no longer executes database migrations. Inherited cron jobs are disabled pending country-aware replacements. The deploy script deliberately stops until separate hosting has been provisioned.

Country is a confirmed legal-employer setting. IP/device locale can suggest it but cannot change payroll rules. Store effective-dated employment jurisdiction per employee: work country, residence country, US work/residence state, local tax jurisdictions and time zone. A company's headquarters is insufficient for remote workers. Currency belongs to the legal entity/payroll; time zone belongs to schedules. Keep UTC instants and local work dates separate.

Initial country definitions: src/lib/global/countries.ts. These are metadata, not integrated calculation engines. Philippine-only features must be removed from Global navigation, APIs, signup seeds, reports, calculations and background jobs before enabling tenants. Merely hiding menu items is insufficient. Existing copied screens still require that integration.

## US payroll requirements
Federal income tax uses the employee's W-4 and the applicable pay-year Publication 15-T tables, including supplemental wages and exempt elections. FICA needs distinct Social Security and Medicare wage bases, year-to-date accumulation and Additional Medicare withholding. FUTA is an employer liability, not an employee deduction. State unemployment employer rates come from assigned notices.

Each state pack needs effective-dated withholding tables, exemption certificates, reciprocity, nonresident rules, wage sourcing, local taxes, unemployment, paid leave/disability programs, wage bases, caps, rounding, reporting and remittance schedules. Also review minimum wage, overtime, pay frequency, wage statements, final pay, sick leave and lawful deductions. Do not treat ordinary income-tax brackets as payroll withholding tables.

All 50 states plus DC remain in scope. States without wage income tax still need payroll program review. Alaska, New Jersey and Pennsylvania have employee unemployment contributions. California SDI, Washington paid leave/WA Cares and other state insurance programs require separate treatment. US local jurisdictions cannot be reduced to one state rate. An exhaustive validated state matrix and annual rate fixtures remain outstanding.

Primary sources:
- https://www.irs.gov/publications/p15
- https://www.irs.gov/publications/p15t
- https://www.dol.gov/agencies/whd/state/payday
- https://oui.doleta.gov/unemploy/agencies.asp
- https://edd.ca.gov/en/Payroll_Taxes/Rates_and_Withholding
- https://paidleave.wa.gov/estimate-your-paid-leave-payments/
- https://www.labor.alaska.gov/estax/2026-experience-rates.html
- https://www.nj.gov/labor/ea/employer-services/rate-info/
- https://www.pa.gov/agencies/dli/resources/for-employers-and-educators/how-to-file/uc-tax/yearly-tax-highlights

## Netherlands payroll requirements
Register the employer with Belastingdienst; collect verified identity, BSN and withholding information with restricted access. Use Dutch payroll tables and payroll-tax-credit elections rather than annual income-tax brackets. Maintain income-relationship identifiers and year-to-date records.

Wage tax and national insurance are employee withholding. Employed-person insurance is an employer cost; applicable healthcare treatment must select employer Zvw or employee Zvw according to worker circumstances, not deduct both indiscriminately. Pension coverage and contribution shares require sector/collective-agreement review. Do not make a universal pension percentage. Holiday allowance, leave, sickness pay, minimum wages, collective agreements and special tax treatment need separate validation.

Payslips need salary components and deductions, employer/employee identification and required statutory information. Support EUR, Dutch/English formatting and Europe/Amsterdam DST. Required outputs include wage statements, annual statements and payroll-tax reporting. GDPR, retention, access controls and international data transfers need review before onboarding.

Primary sources:
- https://business.gov.nl/regulations/payroll-tax/
- https://business.gov.nl/regulations/payslip/
- https://business.gov.nl/staff/personnel-costs-and-salary/salary-and-payslip/
- https://download.belastingdienst.nl/belastingdienst/docs/handboek-loonheffingen-lh0221t63fd.pdf

## Implementation gates
1. Country-aware tenant signup and employee jurisdiction schema; separate database provisioning.
2. Replace PH seeds, government fields, calendars, currency formatting and permission/setup-guide entries.
3. Country-aware shared HR UI with server-side country capability checks.
4. Validated US federal/state/local and Dutch tax adapters; annual versions and official example fixtures.
5. Country-specific payslips, exports, filing integrations and remittance reconciliation.
6. Parallel payroll comparisons and country specialist signoff before production activation.

No country pack may fall back to the Philippine calculation engine. New modules must appear in role permissions and setup guide. This foundation adds no live module or access grant.

## Current implementation checkpoint
Global registration now requires a validated US/NL regional profile, stores company currency/timezone, and does not seed Philippine government contributions, holidays or leave policies. Registration is covered by transaction-mock tests; no live database registration has been tested.

Country changes are refused once a valid legal-employer country is set. Regional settings remain preferences; changing the timezone there does not rewrite existing attendance or schedules.

Copied payroll/billing routes are blocked by the Global route policy and removed from the admin sidebar/setup checklist. This is a transitional guard, not a finished replacement payroll engine. Employee UI, report options and all financial entry points still require an end-to-end audit.

Global Prisma uses GLOBAL_DATABASE_URL and GLOBAL_DIRECT_URL exclusively. Standard Philippine DATABASE_URL/DIRECT_URL are not used. Configure a separate PostgreSQL database, auth secret and storage before end-to-end tests. A Global baseline was applied only to the global schema and recorded in its own _prisma_migrations table. Philippine migration history is archived under prisma/ph-migrations-reference and is not run by Global.

## Shared-project verification (2026-12-09)
- Restricted runtime role: onclock_global_app; current schema: global.
- 120 application tables created (including custom roles); runtime role has zero SELECT/INSERT/UPDATE/DELETE privileges on public tables.
- Global schema is not added to the public Data API.
- Separate Global authentication secret generated locally; credentials are in ignored .env.local only.
- Two synthetic QA companies registered through the real API: US (USD) and Netherlands (EUR), both HTTP 201.
- Local app: http://localhost:3050. It is not a production release.
- Migrations use session pooling (port 5432); runtime uses transaction pooling with a dedicated restricted login.
- Future Global migrations must grant required runtime privileges on newly created tables explicitly.

Use npm run db:validate, db:status or db:deploy for Global schema operations; the wrapper requires an explicit global schema in both connection URLs. Runtime schema-changing endpoints are disabled.

Browser verification: US and NL credential sign-in, country settings load, desktop and 390px mobile screenshots passed. Fixed sidebar spacing during mobile hydration. 48 focused tests passed; TypeScript passed. The webpack production build passed before the last database-isolation hardening changes; a full production release has not been performed.
