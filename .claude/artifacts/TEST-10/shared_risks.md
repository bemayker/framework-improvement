# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion()` returns `{ version, commit }` instead of a string
- frontend/src/api/version.test.ts: expectations move to the object shape; commit cases added
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of the commit next to the version
- frontend/src/components/AppFooter.test.tsx: commit success, pending, failure and unknown-commit tests
- frontend/src/components/LandingPage.test.tsx: version mock resolves the object shape

## Potential conflicts with other independent features
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout; map row flags it). Serialize if run concurrently.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note per its map row). Serialize if run concurrently.
- frontend/src/components/LandingPage.test.tsx was listed by TEST-03 (merged); no in-flight item lists it. BUG-04's map row says it plausibly edits LandingPage.tsx, which this feature does not modify; its stated manifest (NoteForm.tsx, NoteForm.test.tsx, its E2E spec and UAT files) shares no file with this feature.
