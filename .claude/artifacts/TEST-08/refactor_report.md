# Refactor report: TEST-08

Result: 2 improvements applied (4 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md, e2e/uat/scenarios/TEST-04_page_footer.feature | UAT documents point at ports 5173 and 8000 that nothing serves; the script contradicted its own 8010 curl | Naming consistency | RECOMMENDED | Applied: 5173 to 5183, 8000 to 8010 (script lines 8, 17, 23; feature lines 8, 12) |
| 2 | frontend/src/api/version.test.ts | Test asserts the hard-coded fallback literal, not the wiring | DRY violations | RECOMMENDED | Applied: import API_BASE_URL from ./baseUrl and expect `${API_BASE_URL}/api/version`; no new file |

Files examined: e2e/uat/scripts/TEST-04_page_footer_uat_script.md, e2e/uat/scenarios/TEST-04_page_footer.feature, frontend/src/api/version.test.ts, frontend/src/api/baseUrl.ts.

Tests: frontend 33 passed, 0 failed after the changes.
Not applied: the optional separate default-applies-when-unset test (would create a new file; the finding was applicable without it).
