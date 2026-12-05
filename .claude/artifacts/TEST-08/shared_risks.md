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
- frontend/src/api/notes.ts: imports the shared API base URL instead of declaring it
- frontend/src/components/AppFooter.tsx: fetches the backend version at runtime instead of importing package.json
- frontend/src/components/AppFooter.test.tsx: mocks the version client; asserts present and absent paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion moves to the backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml instead of frontend/package.json

Not modified: frontend/src/components/LandingPage.tsx and every backend file (GET /api/version already exists from TEST-05).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a double-submit fix in the note-form wiring plausibly adds a LandingPage test. LandingPage.tsx itself is not in TEST-08's set, which removes the map row's previously flagged overlap on that file.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in the notes client.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, could run concurrently; its map row says it edits the footer). TEST-10 (downstream, footer build commit) also edits it but depends on TEST-08, so it is serialized by the graph.
- backend/app/routers/version.py and backend/app/services/version_service.py are read, not modified, by TEST-08; TEST-09, CHORE-01 and FEAT-8 edit that version slice, and a change to the response shape there would break this footer's contract (`{"version": string}`).
