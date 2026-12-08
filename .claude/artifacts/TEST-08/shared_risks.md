# Shared Risk Analysis, TEST-08

## Files this feature will create
- frontend/src/api/version.ts
- frontend/src/api/version.test.ts
- e2e/tests/TEST-08_footer_app_version.spec.ts
- e2e/uat/scenarios/TEST-08_footer_app_version.feature
- e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
- .claude/artifacts/TEST-08/uat_script.md

## Existing files this feature will modify
- frontend/src/components/AppFooter.tsx: fetches the backend version from GET /api/version; loading and unavailable states; drops the package.json import
- frontend/src/components/AppFooter.test.tsx: mocks the version client; asserts all three states
- frontend/src/components/LandingPage.test.tsx: mocks the version client; footer assertion moves to the mocked backend version
- e2e/tests/TEST-04_page_footer.spec.ts: expected version read from the page's GET /api/version response instead of frontend/package.json
- e2e/uat/scenarios/TEST-04_page_footer.feature: expected version source corrected
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: expected version source corrected

No backend file is modified: GET /api/version already exists on main (TEST-05).

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently). The map row flags frontend/src/components/LandingPage.tsx. This plan leaves LandingPage.tsx untouched, so that overlap is gone, but a client-side BUG-04 fix would plausibly add tests to LandingPage.test.tsx, which this item edits (vi.mock block and the footer test). Keep serializing TEST-08 and BUG-04.
- frontend/src/components/AppFooter.tsx and frontend/src/components/AppFooter.test.tsx may also be modified by FEAT-9 (independent, footer build note). FEAT-9 is unplanned and its row is unmarked; serialize if it is ever scheduled beside TEST-08.
- GET /api/version response shape: TEST-09 (version endpoint reports the build commit, independent) and FEAT-8 change or add the version endpoint. This item modifies none of their files, but its client requires a string `version` field. An additive field is safe; renaming or removing `version` would turn the footer to `version unavailable`.
