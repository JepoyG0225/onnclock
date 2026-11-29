# Feature and module permission requirements

For every new feature, module, page, or privileged action:
- Update `PAGE_PERMISSIONS` in `src/lib/auth/permissions.ts` so it appears in the company role-permissions checklist. Add explicit `paths` for new module routes.
- Reuse an existing permission only if the access scope is intentionally shared. Otherwise add the permission to the type, full catalog, appropriate built-in defaults, and configurable role validation.
- Keep sidebar visibility, direct-page route guards, API authorization, and UI action controls consistent. A read-only user must not edit, delete, approve, reject, reimburse, or configure records.
- Enforce permissions and tenant scope on the server; hiding a button is not authorization. Preserve employee self-service ownership rules.
- Include subfeatures such as designers, reports, configuration, approvals, and exports in the checklist. Label shared permission scopes accurately.
- Run `npm run test:permissions` and TypeScript checks before deployment. Extend the coverage tests for any intentional new access rules.
- Do not change existing companies' role grants merely to add checklist entries.

The user expects deployment after completed changes unless they explicitly request otherwise in the current task.

# Company setup guide maintenance

For every new or materially changed feature/module:
- Update `SETUP_STEPS` in `src/lib/onboarding/setup-journey.ts` in the same change. Include a useful setup/review action, current destination, permission, and plan gate; update existing steps when navigation changes.
- Preserve existing step IDs and saved completion. Use a new stable ID for a newly required setup/review action so it appears for existing companies.
- Keep optional workflows as review steps; do not require sample transactions, uploads, or enabling optional automation to reach completion.
- Hide the guide and active-step overlay only when all applicable steps are complete. Newly added applicable steps should make it visible again; do not persist a permanent dismissal at 100%.
- Extend and run `tests/setup-journey.test.cjs` along with permission checks before deployment.
