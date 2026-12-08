# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: getBackendVersion returns the version and the commit instead of the version string alone
- frontend/src/api/version.test.ts: tests follow the new return shape, plus commit cases
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of the commit next to the version
- frontend/src/components/AppFooter.test.tsx: success, no-commit, pending and failure commit assertions
- e2e/tests/TEST-08_footer_app_version.spec.ts: exact whole-footer text assertion moved to the version span

## Potential conflicts with other independent features
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (TEST-08 follow-up, independent, could run concurrently); serialize if both are scheduled.
- BUG-04 is building concurrently on frontend/src/components/NoteForm.tsx and NoteForm.test.tsx: no overlap, this feature touches neither file nor frontend/src/components/LandingPage.tsx (the map's plausible overlap does not materialize).
- FEAT-9 (independent) edits the frontend footer AppFooter.tsx per its map row; serialize if it is scheduled.
