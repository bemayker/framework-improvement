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
- frontend/src/api/notes.ts: imports the shared API base URL instead of declaring its own
- frontend/src/components/AppFooter.tsx: fetches the version from GET /api/version at runtime instead of importing frontend/package.json
- frontend/src/components/AppFooter.test.tsx: mocks the version client; asserts the present, loading and absent paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client; the footer assertion uses the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed from frontend/package.json to the GET /api/version response
- e2e/uat/scenarios/TEST-04_page_footer.feature: version expectation re-pointed to GET /api/version
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version comparison step re-pointed to GET /api/version

## Potential conflicts with other independent features
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently): a client-side double-submit fix may touch the notes client or its callers; serialize if both run.
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): its note-form submit wiring lives on LandingPage and is tested there. TEST-08 no longer edits LandingPage.tsx itself, which narrows the map's flagged overlap to the test file.
- frontend/src/components/LandingPage.test.tsx and frontend/src/api/notes.ts were also modified by TEST-03 (complete; listed only because its shared_risks lists them).
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, could run concurrently): it edits the footer to show a build note.
- GET /api/version (runtime dependency, not a file overlap): TEST-09 and FEAT-8 change or add the backend version route (backend/app/routers/version.py and its service). A change to the response shape `{"version": string}` or to the "unknown" sentinel would silently move this footer into its failure state; no file is shared.
