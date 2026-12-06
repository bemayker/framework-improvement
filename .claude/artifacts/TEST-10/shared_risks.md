# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: return the commit alongside the version
- frontend/src/api/version.test.ts: object result and commit-tolerance tests
- frontend/src/components/AppFooter.tsx: render the 7-character commit after the version
- frontend/src/components/AppFooter.test.tsx: commit success, version-alone, pending and failure tests
- frontend/src/components/LandingPage.test.tsx: one line, the version mock resolves an object instead of a string
- e2e/tests/TEST-08_footer_app_version.spec.ts: footer assertion relaxed to toContainText

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; a double-submit test on the note form). TEST-10's edit is one line in `beforeEach` (the `getBackendVersionMock.mockResolvedValue` value); a textual merge conflict is unlikely but both builds touch the file, so serialize or expect a trivial rebase. TEST-10 does NOT modify frontend/src/components/LandingPage.tsx, NoteForm.tsx or frontend/src/api/notes.ts, so the map row's LandingPage.tsx warning no longer applies.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout; per its map row). Serialize if run concurrently.
