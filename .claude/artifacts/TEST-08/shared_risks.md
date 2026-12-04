# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/baseUrl.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: imports the base URL from the new `baseUrl.ts` instead of defining it
- frontend/src/components/AppFooter.tsx: fetches the backend version at runtime; loading, resolved and unavailable states
- frontend/src/components/AppFooter.test.tsx: tests for the three footer states
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion moves off `package.json`
- e2e/tests/TEST-04_page_footer.spec.ts: stops asserting the frontend `package.json` version
- e2e/uat/scenarios/TEST-04_page_footer.feature: version step re-sourced to `GET /api/version`
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version step re-sourced to `GET /api/version`

`frontend/src/components/LandingPage.tsx` is NOT modified by this feature (the fetch lives in `AppFooter.tsx`). No backend file is modified: `GET /api/version` already exists from TEST-05 and is consumed unchanged.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a double-submit fix asserted at page level would edit this test file. The map row's `LandingPage.tsx` overlap no longer applies, since TEST-08 leaves `LandingPage.tsx` untouched.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note; status in the map is not done-marked).
- frontend/src/api/notes.ts and frontend/src/components/LandingPage.test.tsx are listed by TEST-03 (independent, complete): no live conflict.
- No backend overlap: TEST-09, BUG-01 and the other `backend/app/main.py` rows are disjoint from this feature's diff. TEST-09 (`version` slice) changes the endpoint this feature consumes; if it changes the response shape `{"version": string}` or the `unknown` sentinel, this feature's client must follow.
