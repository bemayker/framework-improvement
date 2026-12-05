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
- frontend/src/components/AppFooter.tsx: fetches the backend version from GET /api/version at mount instead of importing package.json; renders the app name alone while loading and on failure
- frontend/src/components/AppFooter.test.tsx: mocks the version client; present, absent, loading and backend-not-frontend cases
- frontend/src/components/LandingPage.test.tsx: mocks the version client next to the notes client; footer test asserts the mocked backend version
- frontend/src/api/notes.ts: imports API_BASE_URL from the new baseUrl.ts instead of defining it (no behaviour change)
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml instead of frontend/package.json

Not modified, stated explicitly for the map's scheduling note: frontend/src/components/LandingPage.tsx. No backend file is created or modified; the item relies at runtime on TEST-05's existing GET /api/version.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a client-side double-submit fix in the note-form wiring would add or change tests in this file. TEST-08 does not touch frontend/src/components/LandingPage.tsx itself, so the map's LandingPage.tsx warning no longer applies to the source file, but the test file is still shared; serialize if both run concurrently.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in the createNote client; TEST-08's change there is a one-line import swap.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, could run concurrently): it adds a build note to the same footer; serialize if run concurrently.
- frontend/src/api/notes.ts and frontend/src/components/LandingPage.test.tsx are listed by TEST-03 (independent per the neighbours call, its files already on main); a concurrent TEST-03 re-run would collide on both.
- Runtime, not file, dependency: backend/app/routers/version.py, backend/app/services/version_service.py and backend/app/core/config.py (CORS_ORIGINS) are read by this feature at runtime. FEAT-8 (adds a version route like TEST-05) and the CORS_ORIGINS items (FEAT-15, FEAT-17, FEAT-19, FEAT-20, FEAT-22, FEAT-23, BUG-02, all cancelled) could change what the footer receives, though none edits a TEST-08 file.
