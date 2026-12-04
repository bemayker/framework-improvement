# Refactor report: TEST-08

Outcome: 4 improvements applied (10 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md | Review finding 1: prerequisite curl used port 8000, backend is published on 8010; old 5173/8000 literals on line 8 and step 1 | Naming consistency | RECOMMENDED | Applied: ports 5183 (frontend) and 8010 (backend), also in the setup log line and step 1 |
| 2 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md | Review finding 2: step 10 claimed the TEST-04 spec confirms the version, which moved to TEST-08 | Naming consistency | RECOMMENDED | Applied: dropped "its version" from step 10 |
| 3 | frontend/src/api/version.test.ts | Review finding 3: test hard-coded the fallback URL literal | Naming consistency | RECOMMENDED | Applied: URL built from API_BASE_URL imported from ./baseUrl |
| 4 | frontend/src/api/notes.ts | Import sat below the Note type | Import hygiene | OPTIONAL | Applied: import moved to the top of the module |

Files created: none.
Tests after the pass: npm --prefix frontend test, 34 passed, 0 failed.
