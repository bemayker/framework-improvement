# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion()` returns `{ version, commit }` instead of a string
- frontend/src/api/version.test.ts: tests follow the new return shape, plus commit tests
- frontend/src/components/AppFooter.tsx: renders the short commit next to the version
- frontend/src/components/AppFooter.test.tsx: component tests for the commit
- frontend/src/components/LandingPage.test.tsx: one line, the version mock resolves the new object shape

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, being planned concurrently: double-submit of a note, NoteForm.tsx and its test; the map row also names LandingPage.tsx). TEST-10 changes only the `fetchBackendVersion` mock line (line 33); a BUG-04 change to the note-form tests in the same file would conflict textually only if it edits the `beforeEach` block. LandingPage.tsx itself is not touched by TEST-10.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout); serialize if run concurrently.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note); serialize if run concurrently.
- e2e/tests/TEST-08_footer_app_version.spec.ts is not modified, but its exact-text footer assertion holds only while the backend reports commit `unknown` (BUILD_COMMIT unset, as in local and CI runs). An E2E run against an environment with BUILD_COMMIT set would see `(abc1234)` appended and fail TEST-08's `toHaveText` check.
