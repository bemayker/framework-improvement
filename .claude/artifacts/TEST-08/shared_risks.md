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
- frontend/src/api/notes.ts: API_BASE_URL and requestFailed move to client.ts and are imported back; behaviour unchanged
- frontend/src/components/AppFooter.tsx: version fetched from GET /api/version at runtime instead of imported from package.json
- frontend/src/components/AppFooter.test.tsx: version client mocked; present, pending, failed and null paths
- frontend/src/components/LandingPage.test.tsx: version client mocked; the footer assertion uses the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml instead of frontend/package.json

Not modified, despite the map's note: frontend/src/components/LandingPage.tsx (the footer fetches its own data). No backend file is modified: GET /api/version already exists on main (TEST-05) and is consumed unchanged.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; it changes note-form submit wiring and is likely to add or adjust LandingPage tests). The map's LandingPage.tsx overlap no longer applies, because this plan leaves LandingPage.tsx alone, but the test file overlap keeps the pair serialized.
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently) if its fix touches the notes client; TEST-03 also lists it (complete).
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note; FEAT-6 too per the map, which is downstream of this item).
- backend/app/routers/version.py and backend/app/services/version_service.py are read, not written, by this item; TEST-09 and FEAT-8 (independent) change the version route. A change to the `{"version": ...}` response shape there would break this footer's client.
