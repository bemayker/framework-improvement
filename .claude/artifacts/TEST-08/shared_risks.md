# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/components/AppFooter.tsx: version read from GET /api/version at runtime instead of frontend/package.json; loading and failure render "Task Notes" only
- frontend/src/components/AppFooter.test.tsx: present and absent version paths
- frontend/src/components/LandingPage.test.tsx: stubs the version client; footer assertion uses the stubbed backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from GET /api/version
- e2e/uat/scenarios/TEST-04_page_footer.feature: version step re-pointed to the backend
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version step re-pointed to the backend, ports corrected

frontend/src/components/LandingPage.tsx is deliberately not modified (the footer owns its fetch).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by TEST-03 (independent, could run concurrently; its tree lists the file, though TEST-03 is complete)
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; its map row flags LandingPage.tsx note-form submit wiring, whose test lives in the same file)
- frontend/src/components/AppFooter.tsx and frontend/src/components/AppFooter.test.tsx may also be modified by FEAT-9 (independent, could run concurrently; its map row says it edits the frontend footer, AppFooter.tsx)
- Not independent but noted for the scheduler: TEST-10 (downstream of TEST-08, footer shows the build commit) edits the same footer area and is serialized after this item.
