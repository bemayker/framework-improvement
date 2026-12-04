# Refactor report: TEST-10

Gate result: 1 improvements applied (8 files examined)

Scope: the feature's changed files (frontend/src/api/version.ts, version.test.ts, components/AppFooter.tsx, AppFooter.test.tsx, LandingPage.test.tsx, e2e/tests/TEST-10_footer_build_commit.spec.ts, e2e/tests/TEST-08_footer_app_version.spec.ts, e2e/uat/scenarios/TEST-10_footer_build_commit.feature).

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scenarios/TEST-10_footer_build_commit.feature | Pending-request scenario ends expecting the version and the 7-character commit but never sets BUILD_COMMIT (review RECOMMENDED 1) | Review finding (mandatory input) | RECOMMENDED | Added the `Given the backend runs with BUILD_COMMIT "1b2117a2..."` step; applied |

Checklist pass over the other files: no naming drift, no dead code, no duplicated logic worth extracting (the two "unknown" constants in version.ts name two different backend sentinels), no complexity or layering issues. No file created.

Tests after the change: frontend suite 6 files, 38 tests passed, 0 failed.
