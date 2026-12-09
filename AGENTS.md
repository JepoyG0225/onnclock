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

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
