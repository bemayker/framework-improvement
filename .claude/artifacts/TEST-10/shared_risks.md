# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion()` resolves to `{ version, commit }` instead of a string
- frontend/src/api/version.test.ts: new return shape and commit tests
- frontend/src/components/AppFooter.tsx: renders the 7-character commit after the version
- frontend/src/components/AppFooter.test.tsx: new return shape and commit tests
- frontend/src/components/LandingPage.test.tsx: one line in `beforeEach`, the `fetchBackendVersion` mock resolves to `{ version: BACKEND_VERSION, commit: null }`
- e2e/tests/TEST-08_footer_app_version.spec.ts: expected footer text derived from the response's version and commit

TEST-10 does NOT modify frontend/src/components/LandingPage.tsx, NoteForm.tsx, NoteForm.test.tsx or frontend/src/api/notes.ts, and touches no backend file.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently). TEST-10's edit is the single `fetchBackendVersionMock.mockResolvedValue(...)` line in `beforeEach`; it is required because the shared `../api/version` mock must match the client's new return type, or the footer renders a broken version in every LandingPage test. A BUG-04 edit elsewhere in the file merges textually, but if BUG-04 adds a test asserting the footer text, the mock shape must match the merged client: serialize, or rebase whichever lands second.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently; TEST-08 follow-up, fetch timeout). Same function body; serialize.
- The feature map's note that TEST-10 edits frontend/src/components/LandingPage.tsx does not hold for this plan: LandingPage.tsx is not touched, so the overlap with BUG-04 is LandingPage.test.tsx only.
