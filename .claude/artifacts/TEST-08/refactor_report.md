# Refactor report: TEST-08

Result: 2 improvements applied (9 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md, e2e/uat/scenarios/TEST-04_page_footer.feature | Stale ports (5173, 8000); the stack runs the frontend on 5183 and the backend on 8010 (Phase E RECOMMENDED 1) | Naming consistency | RECOMMENDED | Applied: 8000 to 8010 and 5173 to 5183 in the two TEST-04 files |
| 2 | frontend/src/api/version.test.ts | No test of the configured VITE_API_BASE_URL; only the fallback was asserted (Phase E RECOMMENDED 2) | Test gap | RECOMMENDED | Applied: added the configured-base-URL test and `vi.unstubAllEnvs()` in afterEach; no new file |

Not changed: the same stale ports in the TEST-01 and TEST-03 UAT files, which belong to other items and are outside this feature's scope.

Examined: version.ts, version.test.ts, AppFooter.tsx, AppFooter.test.tsx, LandingPage.test.tsx, the TEST-04 script and feature, the TEST-08 script and feature. No other findings.

Tests: frontend suite 35 passed (6 files).
