# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/baseUrl.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/helpers/backendVersion.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/components/AppFooter.tsx: fetches the backend version at runtime instead of importing package.json
- frontend/src/components/AppFooter.test.tsx: present, absent and loading paths with the version client mocked
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion re-pointed to the backend version
- frontend/src/api/notes.ts: imports API_BASE_URL from the new shared module
- e2e/tests/TEST-04_page_footer.spec.ts: version expectation re-pointed from frontend/package.json to the backend version

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): BUG-04's note-form double-submit fix plausibly adds a test there. TEST-08 does NOT modify frontend/src/components/LandingPage.tsx, which narrows the map's flagged overlap to the test file; serialize if both manifests list it.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix touches createNote; TEST-08's change there is a one-line import.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note) and FEAT-6 (downstream of TEST-08); serialize if run concurrently.
- Runtime contract, not a file: TEST-09 (independent, being planned now) changes GET /api/version (backend/app/routers/version.py, schemas/version.py, services/version_service.py). TEST-08 reads only the `version` field; an additive field is safe, a rename or removal of `version` breaks this footer. No file overlap with TEST-09 or BUG-01 (both backend only).
