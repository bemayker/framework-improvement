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
- frontend/src/api/notes.ts: imports the API base URL from the new shared module instead of declaring it (no behaviour change)
- frontend/src/components/AppFooter.tsx: version fetched from GET /api/version at runtime instead of imported from package.json
- frontend/src/components/AppFooter.test.tsx: tests for version present, pending and failed
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion expects the backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from backend/pyproject.toml instead of frontend/package.json
- e2e/uat/scenarios/TEST-04_page_footer.feature: version source wording corrected
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version source wording corrected

Runtime dependency (no file edited): backend GET /api/version (backend/app/routers/version.py, TEST-05). An item that changes that route's path or response shape breaks this footer.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by TEST-03 (independent, could run concurrently; TEST-03 is complete on main, so no live conflict)
- frontend/src/api/notes.ts may also be modified by TEST-03 (independent, could run concurrently; complete on main, so no live conflict)
- frontend/src/api/notes.ts and frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent; its map row flags LandingPage.tsx, which this plan no longer edits; BUG-04 merged as 150f9399, so no live conflict)
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, could run concurrently; its row says it edits the frontend footer)
- backend/app/routers/version.py (read at runtime, not edited) may be changed by TEST-09 or FEAT-8 (independent; both add or change a version route); a change to GET /api/version's path or the `version` field would break this footer
