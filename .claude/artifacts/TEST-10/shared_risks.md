# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion` returns `{ version, commit }` instead of a string
- frontend/src/api/version.test.ts: tests for the new return shape and the null-commit cases
- frontend/src/components/AppFooter.tsx: renders the 7-character commit after the version
- frontend/src/components/AppFooter.test.tsx: success, pending, failure and unusable-commit paths
- frontend/src/components/LandingPage.test.tsx: version-client mock returns the new object shape

TEST-10 does not modify frontend/src/components/LandingPage.tsx, NoteForm.tsx or NoteForm.test.tsx.

## Potential conflicts with other independent features
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently; its map row names a fetch timeout in version.ts). CHORE-02 lists no files of its own yet.
- frontend/src/components/LandingPage.test.tsx was last edited by TEST-03 (complete); BUG-04 (building now) lists NoteForm.tsx, NoteForm.test.tsx and its UAT files, which is disjoint from this feature. The map row's LandingPage.tsx warning does not apply: TEST-10 leaves LandingPage.tsx unchanged.
- Contract change: any concurrent item that calls `fetchBackendVersion` or mocks `../api/version` with a string would break against the new object shape. Today only AppFooter.tsx, AppFooter.test.tsx and LandingPage.test.tsx do.
