# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion` resolves to `{ version, commit } | null` instead of `string | null`
- frontend/src/api/version.test.ts: assertions follow the new result shape; commit cases added
- frontend/src/components/AppFooter.tsx: renders the 7-character commit after the version
- frontend/src/components/AppFooter.test.tsx: success, pending, failure and commit-absent cases
- frontend/src/components/LandingPage.test.tsx: `fetchBackendVersion` mock value changes to the object shape

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): BUG-04 fixes double submit of the note form, which LandingPage.test.tsx exercises; TEST-10 changes only its `fetchBackendVersion` mock value, a textual neighbour of BUG-04's likely edits. The map row also names frontend/src/components/LandingPage.tsx for both; TEST-10 does NOT modify LandingPage.tsx. BUG-04's NoteForm.tsx, NoteForm.test.tsx and BUG-04-named e2e/UAT files do not overlap TEST-10's files. Serialize if both builds touch LandingPage.test.tsx.
- frontend/src/api/version.ts, frontend/src/api/version.test.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (TEST-08 follow-up, independent, could run concurrently): a fetch timeout in the same client function whose return type TEST-10 changes. Serialize.
- Any later spec or test that mocks `fetchBackendVersion` with a bare string (the pre-TEST-10 shape) breaks after this merges; on main at 6683edc9 the only two such files, AppFooter.test.tsx and LandingPage.test.tsx, are both in this manifest.
- e2e/tests/TEST-08_footer_app_version.spec.ts asserts the exact footer text `Task Notes v{version}`. It stays green wherever `BUILD_COMMIT` is unset (local default and CI, whose workflows set no `BUILD_COMMIT`), but would fail on an environment that sets one. Not modified by this plan (out of the criteria's scope); flagged for any item that wires `BUILD_COMMIT` into CI.
