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
- frontend/src/api/notes.ts: imports API_BASE_URL from the new baseUrl.ts instead of defining it (two lines; no behaviour change)
- frontend/src/components/AppFooter.tsx: fetches the backend version from GET /api/version at runtime instead of importing package.json
- frontend/src/components/AppFooter.test.tsx: backend-version, loading and failure paths
- frontend/src/components/LandingPage.test.tsx: mocks ../api/version and asserts the mocked backend version in the footer
- e2e/tests/TEST-04_page_footer.spec.ts: asserts the backend's version instead of frontend/package.json's
- e2e/uat/scenarios/TEST-04_page_footer.feature: same re-point, port corrected to 5183
- e2e/uat/scripts/TEST-04_page_footer_uat_script.md: same re-point, ports corrected

frontend/src/components/LandingPage.tsx is NOT modified (the footer is self-contained), contrary to the feature_map row's "plausibly edits" note.

## Potential conflicts with other independent features
- frontend/src/api/notes.ts may also be modified by BUG-04 (independent, could run concurrently): BUG-04's double-submit fix may touch the notes client; TEST-08 only replaces the base-URL constant there with an import. Serialize if both manifests list it.
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently) if its fix lands in LandingPage.tsx and adds page-level tests; TEST-08 edits only the footer assertion and adds a ../api/version mock there.
- frontend/src/components/LandingPage.tsx: not touched by TEST-08, so the feature_map's TEST-08 and BUG-04 warning on that file no longer applies to TEST-08.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, could run concurrently; footer build note). FEAT-9 is not open in the tracker per its map row, so no live conflict.
- No other independent item lists a TEST-08 file (neighbours call: rows=54 independent=44 with-files=2; TEST-02 and TEST-03 list files, none of them a TEST-08 file other than TEST-03's notes.ts, LandingPage.tsx and LandingPage.test.tsx, and TEST-03 is complete).
