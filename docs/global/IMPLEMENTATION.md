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

## December 9 continuation: isolated HR preview
- Created dedicated Vercel project `onclock-global` (prj_urJWAncYzO0QYIsKwgvfSySrfSSt). Vercel Authentication protects preview URLs. No production credentials or custom domain are configured.
- Preview uses the restricted Global runtime database role and a separate signing secret. No privileged migration URL is uploaded: the hosted direct URL uses the restricted runtime role too.
- `npm run deploy` verifies the project and explicitly deploys to preview. Global is not connected to the PH project's Git deployment flow.
- Added append-only employee work/residence jurisdiction history with effective dates, US state/locality fields, IANA time zones, reason, audit events and tenant/department-scoped read/write permissions. History appears on employee profiles and the setup checklist.
- Applied migrations 20261209020000 and 20261209030000 only in global. 121 tables; runtime role still has zero access to PH public tables.
- Removed PH government IDs/contribution switches from Global employee forms/portal and government reports from Reports Center. Disabled PH reports, loans/advances, tax annualization and inherited cron endpoints until replacements are ready.
- New Global schedules require explicit time-zone selection; company time zone is used when resolving unscheduled employee dates. Neutral DB defaults no longer infer Filipino nationality or enable PH contributions.
- Browser checks passed for US and NL employee creation, jurisdiction writes/reads, cross-tenant denial and 390px layout. 29 permission tests, 22 Global/setup tests, 8 schedule/DST tests passed; TypeScript passed before latest small follow-up edits.

### Remaining launch blockers (not completed)
- Validated statutory payroll engines for US federal, all 50 states + DC/localities, and Netherlands; 2026/2027 versioning, official examples, YTD imports, employer registrations, filing/remittance and country payslips.
- Validated biweekly payroll calculations. Employee storage, creation and import now accept BIWEEKLY; legacy PH computation explicitly rejects it.
- Complete country/locale audit: attendance fallbacks, daily report labels, leave accrual/holiday rules, expense currencies, employee import and recruitment conversion.
- Dedicated private document/photo storage access and email delivery configuration. Neither is configured on preview; do not onboard real employee documents there.
- Global subscription pricing/billing, production environment, privacy/retention policies and country payroll specialist validation.
- Netherlands translation. English UI remains the available preview language.

Sources rechecked December 9, 2026: IRS Publication 15 (https://www.irs.gov/publications/p15), DOL state payday requirements (https://www.dol.gov/agencies/whd/state/payday), Dutch payroll employer registration (https://business.gov.nl/regulations/payroll-tax/) and payslip requirements (https://business.gov.nl/regulations/payslip/). These sources inform implementation requirements; checking them is not a completed statutory validation.

## Pilot scope confirmed December 9
User specified Texas, Arizona and Nicaragua as the first client locations. Prioritize TX/AZ employee work and residence rules plus a separate NI country pack; Netherlands remains in the broader roadmap. Nicaragua is now selectable for registration and employee jurisdictions with NIO, es-NI formatting and America/Managua. This is regional setup, not a validated payroll engine or Spanish translation.

Validation sources:
- Texas state personal income tax: https://www.texas.gov/business-taxes/taxes . No state personal income tax does not remove federal tax/FICA or employer unemployment obligations.
- Arizona A-4 elections and missing-form handling: https://azdor.gov/business/withholding-tax and https://azdor.gov/forms/withholding-forms/arizona-withholding-percentage-election . Store the election and effective date; do not use the annual income tax rate as payroll withholding.
- Texas employer unemployment rates: https://efte.twc.texas.gov/estimate_cbs_and_tax_rates.html . Obtain the employer's assigned rate instead of applying the new-employer rate to everyone.
- Nicaragua INSS regimes: https://inss-princ.inss.gob.ni/index.php/tramites-37/10-afiliaciones/13-regimenes-de-afiliacion . Confirm regime, employer headcount classification and applicable rates before implementation.
- Nicaragua DGI wage withholding: https://www.dgi.gob.ni/FAQ/periodo_fiscal_y_tarifa_del_im.htm . Verify current legislation; older worked examples can contain obsolete INSS rates.
- Nicaragua currency: https://bcn.gob.ni/informacion-general-de-billetes-y-monedas-0 . C?rdoba is the national currency.

Hosting issue found and corrected during QA: the first CLI env-add attempt returned success without persisting preview variables. Verified and saved variables through the Vercel API instead; no production environment is configured. Preview needs a new deployment after environment changes.

Latest checkpoint: Global-only BIWEEKLY migration applied; independent dependencies installed and updated. TypeScript passed after regenerating stale Next route types. 22 Global/setup tests, 29 permission tests and six jurisdiction tests (including TX/AZ/NI) pass. Dependency audit still has unresolved findings; do not treat the preview as production-ready.

Hosted QA found pooled connections resolving unqualified custom-role SQL to the default schema, correctly denied by database isolation. Qualified raw application table references with global across roles, attendance, schedules, leave and recruitment. US/NL hosted sign-in/settings/employee queries passed before the correction; NI retest pending. No PH table grants were added. Production dependency audit: four findings (two high, two low), zero critical.

Final hosted checkpoint: protected preview https://onclock-global-3rhz2x8bl-jepoyg0225s-projects.vercel.app built successfully. US, Netherlands and Nicaragua credential sign-in, country-settings reads and employee queries all passed after schema qualification. No Global production release has been made.


## December 10 checkpoint: regional attendance and pilot hardening
This checkpoint supersedes older storage, dependency, and deduction status above. Global is still a protected preview, not a production-ready payroll service.

- User selected employer-configured deductions with regional guidance instead of shipping automated statutory tax engines. The configuration/calculation helper exists; it is not yet connected to a complete Global payroll run, payslip, and export workflow. Philippine financial routes remain blocked.
- Public marketing remains at onclockph.com/global and now advertises $7 per employee. Billing cadence is not confirmed. Pilot activation remains manual; there is no live subscription checkout.
- Private employee document upload, quota accounting, authenticated signed download, cross-company denial, and public-object denial passed with a synthetic PDF that was deleted after testing. Global storage bucket names remain isolated.
- Authentication hardening includes hashed, one-use reset tokens, shared rate limits, password-byte limits, and session revocation after password or access changes. Current hosted preview SMTP authentication still fails with provider error 535; no test email was sent.
- Attendance activity dates, numbering, report boundaries, timestamps, CSV/print labels use company timezone. Custom half-day labels use the saved schedule timezone. Removed inherited clock-in logic that silently relocated historical Philippine overnight records.
- Calendar-day filtering uses the next local midnight, not a fixed 24 hours. Tests cover Chicago 23/25-hour DST days, Phoenix, Managua and Amsterdam. Date-only shift fields remain UTC date keys.
- Regional API checks passed for synthetic US (America/New_York), NL (Europe/Amsterdam), and NI (America/Managua) accounts. 71 focused tests and 29 permission tests passed; TypeScript passed. npm audit --omit=dev reported zero known vulnerabilities at this checkpoint.

### Remaining launch gates
1. Mount the isolated Global application under /global with separate asset/API paths, authentication cookie names and paths, reset/invitation URLs, storage references and service-worker/cache scope. Do not proxy the current root-path application into PH production.
2. Repair SMTP authentication and verify actual reset and invitation delivery using authorized test recipients.
3. Complete employer-configured Global payroll workflows and validate calculations, rounding, periods, earnings, deductions, net pay, payslips and exports. No fallback to PH statutory rules.
4. Finish country/locale auditing for attendance beyond this activity/report fix, employee imports, recruitment, expenses, leave policies and holidays; review production privacy/retention settings.
5. Run full hosted company-admin and employee end-to-end launch checks before opening pilot activation publicly.


### December 10 continuation: same-domain isolation groundwork
- SMTP work deferred at the user's request. Password-reset/invitation delivery remains unavailable until provider authentication is repaired.
- Implemented opt-in /global basePath. Scoped browser API fetches, native navigation, assets, event streams, auth action handlers, portal markers, impersonation cookies and browser preference keys. Auth cookies use distinct onclock-global names and /global paths.
- Public URL construction and company portal links now honor the Global application prefix. The legacy PH service worker/offline shell and native-app upgrade prompts are unavailable in Global pending dedicated replacements.
- Local real-browser admin login, report navigation, and mobile employee login passed with no root-path requests. The temporary synthetic employee and user were removed after testing.
- 75 focused tests, 30 permission tests and TypeScript passed. Prefixed protected deployment built successfully. NEXT_PUBLIC_GLOBAL_BASE_PATH=/global is saved for future preview builds.
- This does not enable PH production rewrites or publish Global application routes on onclockph.com. Production routing still requires the final hosted checks and a controlled PH rewrite. Marketing remains live at /global.


### December 10: employer-reviewed payroll and launch preparation
- Added separate Global payroll tables, run preparation, employee-level review, fixed/percentage/reviewed deductions, employer costs, approval locking, manual payment recording, CSV registers and employee PDF payslips. No Philippine engine is used. Monthly salaries annualize by frequency; hourly/daily pay uses reviewed units; partial periods require explicit adjustments.
- Server-side tenant/role/department checks, optimistic versions, row locks, overlap prevention, negative-net-pay blocking and frozen calculation inputs are enforced. Approved amounts cannot be edited or voided. No bank transfer or statutory filing is performed.
- Global-only migration applied; restricted runtime role has zero PH table privileges. Synthetic full payroll lifecycle passed; PDF visually inspected and fits one page for ordinary records.
- Removed Philippine import identifier fields, made expense payment dates company-local, disabled inherited hard-coded operator/subscription seed routes and added a system-admin API gate.
- Manual pilot access now depends on active subscription state rather than Philippine seat pricing. Expired access shows a support notice instead of linking to unavailable PH billing. Storage pilot quota is 200 MB plus manually provisioned capacity; no storage checkout is enabled.
- `scripts/global-pilot.cjs` inspects by default; activation requires explicit company, Global system operator, seats, expiry and reason, and creates an audit record. No invitations, invoices or payments are sent.
- SMTP remains deferred by the user. Native/offline clients, statutory calculation/filing, and subscription checkout are unavailable. English remains the UI language.
- Production routing and final hosted verification are in progress; do not infer launch completion from this checkpoint.

### December 10: controlled pilot deployment verified
- Global production release `560bb2b` is Ready. PH routing release `102d55a` is Ready; marketing stays at https://onclockph.com/global and the isolated application is available at /global/login and /global/register.
- Public-path sign-in, regional settings, payroll and tasks passed for synthetic US, Netherlands and Nicaragua companies. Mobile employee sign-in passed with Global-scoped cookies and no unprefixed PH requests.
- Public-path synthetic payroll passed create, review, calculation, approval, locked-edit rejection, payment recording, CSV register and PDF download. Test employee and payroll were deleted after verification.
- Unauthenticated payroll returns 401. PH login remains accessible. Deferred email recovery returns 503 rather than claiming delivery. Production dependency audit reports zero known vulnerabilities.
- Restricted database role has access to 124 Global tables and zero PH tables. No PH customer records were modified by the Global validation.
- The user-designated sales@nexdevsystems.io Global system administrator was created in a separate administration company. A hashed, one-use, 24-hour password setup token was delivered only in a private Desktop file; no email or plaintext password was sent. Pilot activation remains explicit and audited through scripts/global-pilot.cjs.
- This is an employer-reviewed pilot release, not a certified country tax engine. SMTP delivery is deferred at the user's request; automated statutory filing/calculation, subscription checkout and dedicated Global native/offline clients remain unavailable. Employers must configure and review deductions and their local obligations.
