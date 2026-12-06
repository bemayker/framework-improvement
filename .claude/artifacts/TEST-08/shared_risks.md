# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/apiBaseUrl.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: imports the shared API_BASE_URL instead of defining it (behaviour unchanged)
- frontend/src/components/AppFooter.tsx: fetches the version from GET /api/version at runtime instead of importing frontend/package.json
- frontend/src/components/AppFooter.test.tsx: mocks the version client; present, absent and loading paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client; drops the package.json import
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed to the backend's /api/version response
- e2e/uat/scenarios/TEST-04_page_footer.feature: version step re-pointed to the backend
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version prerequisite and step re-pointed to the backend

Runtime dependency, no file change: GET /api/version (backend/app/routers/version.py, services/version_service.py, schemas/version.py, from TEST-05). The client reads only the `version` field.

## Potential conflicts with other independent features
- frontend/src/api/notes.ts may also be modified by TEST-03 (independent, could run concurrently; its listed files include it). TEST-03 is the shipped notes slice; serialize only if it is re-run.
- frontend/src/components/LandingPage.test.tsx may also be modified by TEST-03 (independent, could run concurrently; its listed files include it). Same note as above.
- frontend/src/components/LandingPage.test.tsx (and, if its fix is client-side, frontend/src/api/notes.ts) may also be modified by BUG-04 (independent, could run concurrently; its map row flags LandingPage.tsx, which this plan no longer edits, but its tests live in the same LandingPage.test.tsx). Serialize if run concurrently.
- frontend/src/components/AppFooter.tsx and AppFooter.test.tsx may also be modified by FEAT-9 (independent, could run concurrently; its map row says it edits the frontend footer, AppFooter.tsx). Serialize if run concurrently.
- The GET /api/version response may also be changed by TEST-09 (independent, could run concurrently; its row adds the build commit to the version slice) and FEAT-8 (independent; adds a version route). No shared file with this plan; the risk is contractual: TEST-08 breaks only if `version` is renamed or removed, not if a field is added.
