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
- frontend/src/components/AppFooter.test.tsx: present, absent and loading paths
- frontend/src/components/LandingPage.test.tsx: mocks the version client, footer assertion re-pointed
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed to /api/version
- e2e/uat/scenarios/TEST-04_page_footer.feature: version source re-pointed to /api/version
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: version comparison step re-pointed to /api/version

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by TEST-03 (independent per the neighbours call, lists LandingPage.tsx and LandingPage.test.tsx; complete on main, so no live conflict)
- frontend/src/api/notes.ts may also be modified by TEST-03 (independent, lists it; complete on main, so no live conflict)
- frontend/src/components/LandingPage.tsx is named by BUG-04's and TEST-08's feature_map rows as a shared file; this plan does not modify LandingPage.tsx, and BUG-04's own file list (NoteForm.tsx, NoteForm.test.tsx) is disjoint from this feature's
- FEAT-9 (independent) edits the frontend footer (AppFooter.tsx per its map row) and could run concurrently; it lists no files of its own, so serialize if both are scheduled together
