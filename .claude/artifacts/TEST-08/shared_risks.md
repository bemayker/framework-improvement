# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/client.ts
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/api/notes.ts: imports API_BASE_URL from the new client.ts instead of defining it
- frontend/src/components/AppFooter.tsx: fetches the backend version at runtime; app name alone while loading and on failure
- frontend/src/components/AppFooter.test.tsx: mocks the version client; covers present, pending, failed and sentinel paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion uses the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml instead of frontend/package.json

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, double-submit fix on the note form; already serialized behind this item). LandingPage.tsx itself is NOT modified by this plan, which narrows the overlap the feature map flags to the test file.
- frontend/src/api/notes.ts may also be modified by BUG-04 if its fix lands in the notes client (independent; already serialized behind this item).
- No backend file is modified, so this item is disjoint from TEST-09 and BUG-01 (backend, running in parallel). It depends at runtime on the existing backend GET /api/version (TEST-05): TEST-09 changes that endpoint (adds the build commit). If TEST-09 renames or removes the `version` field, the footer falls back to the app name alone; an additive field is harmless.
