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
- frontend/src/api/notes.ts: imports API_BASE_URL from the new baseUrl module instead of defining it
- frontend/src/components/AppFooter.tsx: fetches the backend version from GET /api/version on mount
- frontend/src/components/AppFooter.test.tsx: present, loading and absent paths with the version client mocked
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion re-pointed from package.json to the backend version
- e2e/tests/TEST-04_page_footer.spec.ts: version assertion re-pointed to the page's GET /api/version response
- e2e/uat/scenarios/TEST-04_page_footer.feature: version scenario re-pointed to the backend; port 5183
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version step re-pointed to the backend; ports 5183 and 8010

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): its fix to double-submit is note-form submit wiring and plausibly adds a LandingPage test. The feature map's flag names frontend/src/components/LandingPage.tsx; this plan does NOT modify LandingPage.tsx itself (the footer fetch lives in AppFooter), so the live overlap is the test file. Serialize if run concurrently.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in the notes client (for example de-duplicating createNote calls). Serialize if run concurrently.
- frontend/src/components/LandingPage.tsx and frontend/src/api/notes.ts were listed by TEST-03's shared_risks.md (independent per the map; TEST-03's code is already on main at plan base 4c935303); no live conflict expected unless TEST-03 is re-run.
- frontend/src/components/AppFooter.tsx is downstream TEST-10's file (footer shows the build commit); TEST-10 depends on TEST-08, so it is sequenced after this item rather than concurrent.
