# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/config.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: imports the shared API base URL from ./config instead of declaring its own
- frontend/src/components/AppFooter.tsx: fetches GET /api/version on mount; renders "Task Notes v{version}" or exactly "Task Notes"
- frontend/src/components/AppFooter.test.tsx: mocks the version client; asserts version present and absent
- frontend/src/components/LandingPage.test.tsx: mocks the version client so the footer assertion uses the backend's version
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed from frontend/package.json to the GET /api/version response
- e2e/uat/scenarios/TEST-04_page_footer.feature: version scenario re-pointed to the backend
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: prerequisite and version step re-pointed to the backend

frontend/src/components/LandingPage.tsx is NOT modified: the footer owns its fetch. No backend file changes (GET /api/version already exists from TEST-05).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): its note-form double-submit fix plausibly adds a LandingPage test. The map row's flagged file, frontend/src/components/LandingPage.tsx, is not in this feature's set, so that specific overlap no longer applies; serialize only if BUG-04's manifest lists LandingPage.test.tsx.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent) if its fix wires a guard into the notes client; serialize if BUG-04's manifest lists it.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, cancelled verify item editing the footer): serialize if it is ever scheduled.
- No overlap with TEST-09, BUG-01 or the other backend-only items (this feature changes no backend file).
