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
- frontend/src/components/AppFooter.tsx: fetch the backend version at runtime, render it only when resolved
- frontend/src/components/AppFooter.test.tsx: mock the version client, assert present and absent paths
- frontend/src/components/LandingPage.test.tsx: mock the version client, footer assertion re-pointed to the mocked backend version
- frontend/src/api/notes.ts: import the shared API base URL instead of declaring it
- e2e/tests/TEST-04_page_footer.spec.ts: version assertions re-pointed to the backend's /api/version
- e2e/uat/scenarios/TEST-04_page_footer.feature: same re-pointing
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: same re-pointing

`frontend/src/components/LandingPage.tsx` is NOT modified by this feature: the footer owns its fetch, so the page that renders it is unchanged.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): a note-form double-submit fix that touches LandingPage.tsx would likely adjust its test file. TEST-08 does not touch LandingPage.tsx itself, so the map's flagged LandingPage.tsx overlap does not hold; the test-file overlap does, and is a small textual merge (TEST-08 adds a vi.mock and changes one footer assertion).
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent) if its fix lands in the notes client; TEST-08's change there is one import line.
- frontend/src/components/LandingPage.test.tsx and frontend/src/api/notes.ts were listed by TEST-03 (independent per the neighbours call, complete on main); no live conflict.
- No overlap with TEST-09, BUG-01 or any backend-only item: TEST-08 touches no backend file.
