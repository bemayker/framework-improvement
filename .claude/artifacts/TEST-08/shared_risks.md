# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/config.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/helpers/backendVersion.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: imports API_BASE_URL from ./config instead of declaring it; no behaviour change
- frontend/src/components/AppFooter.tsx: version fetched from GET /api/version at runtime instead of imported from frontend/package.json
- frontend/src/components/AppFooter.test.tsx: mocks ../api/version; asserts version-present and version-absent paths
- frontend/src/components/LandingPage.test.tsx: mocks ../api/version; footer assertion uses the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed from frontend/package.json to the backend's /api/version response

Not modified, stated for the scheduler: frontend/src/components/LandingPage.tsx (the fetch lives in AppFooter), and every backend file, including backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/app/core/config.py and backend/app/main.py (GET /api/version already exists and is consumed read-only).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a double-submit fix in the note-form wiring would likely add a test there. TEST-08 only adds a `vi.mock("../api/version")` block and changes the one footer test; a concurrent edit is a small textual merge, not a semantic conflict. LandingPage.tsx itself is not touched by TEST-08, so the LandingPage.tsx overlap the map flags for BUG-04 does not apply.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in the client layer; TEST-08 changes only notes.ts's base-URL import lines.
- frontend/src/components/AppFooter.tsx and AppFooter.test.tsx may also be modified by FEAT-9 (independent, frontend footer build note) and by TEST-10 (downstream of TEST-08, footer shows the build commit); TEST-10 is held behind this item, FEAT-9 could run concurrently and would collide on the footer render.
- GET /api/version response shape may be changed by TEST-09 (independent, planned concurrently, adds a `commit` field) and FEAT-8 (independent, version route). No shared file: TEST-08 edits no backend file, and its client reads only `version` and ignores other fields, so an additive change is safe. A rename or removal of `version` would break the footer.
