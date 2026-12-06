# Refactor report: TEST-08

Result: 1 improvements applied (9 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | frontend/src/api/baseUrl.ts | `DEFAULT_API_BASE_URL` exported but imported nowhere (line 3, used only on line 5); carried from the Phase E RECOMMENDED finding. No test references it. | Dead code | RECOMMENDED | Drop `export`, keep the constant module-private. Applied. |
| 2 | e2e/tests/TEST-08_footer_app_version.spec.ts, e2e/tests/TEST-04_page_footer.spec.ts | `VERSION_PATH`, `isVersionApiUrl` and `openLandingPageAndReadBackendVersion` are duplicated across the two specs | DRY violations | OPTIONAL | Extract into a shared e2e helper. Not applied: it needs a new file, which this gate may not create for its own findings. Left for a later feature. |

Examined with no further findings: version.ts, notes.ts, AppFooter.tsx, version.test.ts, AppFooter.test.tsx, LandingPage.test.tsx.

Files created: none.

Frontend tests after the change: 34 passed, 0 failed (6 files).
