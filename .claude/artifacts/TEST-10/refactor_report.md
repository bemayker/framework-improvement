# Refactor report: TEST-10

Gate result: 1 improvements applied (10 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md, .claude/artifacts/TEST-10/uat_script.md | Step 2.4 ran Playwright through the frontend npm prefix, but `@playwright/test` is a root dependency only; prerequisites installed only frontend deps (self-review RECOMMENDED 1) | Naming consistency / accuracy of artifact | RECOMMENDED | Applied: step 2.4 now `npm exec --no -- playwright test ...` from the repo root; prerequisites add root `npm ci` and `npx playwright install` |

## Disposition of the self-review RECOMMENDED finding

Applied in both copies. Verify line (`npm --prefix frontend exec --no -- playwright test ...`) could not be run end to end: no stack was listening on 5183 or 8010 (`run-env.sh --probe`). What was run: `playwright --version` through both the frontend prefix and the root prefix; both print 1.61.1, so the frontend prefix only resolves the tool by walking up to the root `node_modules`, which confirms the dependency belongs to the root and the old prerequisites were incomplete. The frontend-prefixed command is therefore fragile (works only when root deps happen to be installed), and the fix stands.

## Other files examined, no findings

frontend/src/api/version.ts, version.test.ts, components/AppFooter.tsx, AppFooter.test.tsx, LandingPage.test.tsx, e2e TEST-08 and TEST-10 specs, TEST-10 .feature.
