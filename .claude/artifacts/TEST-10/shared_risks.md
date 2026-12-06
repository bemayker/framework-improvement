# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchAppVersion` resolves to `{ version, commit } | null` instead of `string | null`
- frontend/src/api/version.test.ts: object-shape assertions and commit tests
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of the commit next to the version
- frontend/src/components/AppFooter.test.tsx: success with commit, version alone, pending, failure
- frontend/src/components/LandingPage.test.tsx: one line, the `fetchAppVersion` mock's resolved value becomes `{ version: MOCKED_VERSION, commit: null }`

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; note-form double submit). TEST-10 changes only the `fetchAppVersionMock.mockResolvedValue(...)` line in `beforeEach`; a textual conflict is unlikely but the file is shared, so serialize the builds or rebase the second. TEST-10 does not touch frontend/src/components/LandingPage.tsx, which the map row flagged as plausible.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout); serialize if run concurrently. Any other caller of `fetchAppVersion` must adopt the object return shape.
- e2e/tests/TEST-08_footer_app_version.spec.ts (not modified here) asserts the exact footer text `Task Notes v{version}`; it holds on the default stack where BUILD_COMMIT is unset, but would fail on a stack built with BUILD_COMMIT set. Not a conflict with another item; recorded for the handover environment.
