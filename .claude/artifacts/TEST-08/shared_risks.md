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
- frontend/src/api/notes.ts: imports API_BASE_URL from the new baseUrl.ts instead of declaring it
- frontend/src/components/AppFooter.tsx: fetches the version from GET /api/version; loading and failure render the app name only
- frontend/src/components/AppFooter.test.tsx: mocks the version client; present, pending, failed and sentinel paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client; drops the package.json version assertion
- e2e/tests/TEST-04_page_footer.spec.ts: drops the frontend package.json version assertions

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; BUG-04 edits the note-form submit wiring in LandingPage.tsx and plausibly its test). TEST-08 no longer edits LandingPage.tsx itself.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its double-submit fix lands in the notes client.
- Runtime contract, not a file: TEST-09 (independent, planned concurrently) may extend the GET /api/version response in backend/app/routers/version.py and schemas/version.py with a build-commit field. TEST-08 edits no backend file and its client reads only `version`, so the two do not collide on files; a TEST-09 change that renamed or removed `version` would break this footer.
