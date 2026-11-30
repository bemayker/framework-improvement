# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion` returns `{ version, commit }` (commit cut to 7 characters, or null)
- frontend/src/api/version.test.ts: expectations follow the new return shape; commit cases added
- frontend/src/components/AppFooter.tsx: renders the commit span after the version
- frontend/src/components/AppFooter.test.tsx: success, version-alone, pending and failure paths
- frontend/src/components/LandingPage.test.tsx: the `fetchBackendVersion` mock resolves an object instead of a string (the `BACKEND_VERSION` constant and the `beforeEach` mock line only)
- e2e/tests/TEST-08_footer_app_version.spec.ts: footer text expectation derived from the response's commit

Not modified by TEST-10: frontend/src/components/LandingPage.tsx, frontend/src/components/NoteForm.tsx, frontend/src/api/notes.ts.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently). TEST-10 changes only the version mock near the top of the file (the `BACKEND_VERSION` constant and the `beforeEach` mock value); BUG-04 would add or change note-submit tests. Separate hunks, so a textual conflict is unlikely, but serialize the merges and rebase the second onto the first.
- frontend/src/components/LandingPage.tsx: the feature map flags it for TEST-10 and BUG-04, but TEST-10 does not edit it, so there is no conflict on that file.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (TEST-08 follow-up, independent): a fetch timeout in the same client function TEST-10 reshapes. Serialize if run concurrently.
