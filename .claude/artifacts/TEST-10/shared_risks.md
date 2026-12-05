# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: getBackendVersion renamed to getBackendBuildInfo, returns version and commit
- frontend/src/api/version.test.ts: tests follow the new return shape, commit tests added
- frontend/src/components/AppFooter.tsx: renders the 7-character commit after the version
- frontend/src/components/AppFooter.test.tsx: mocks getBackendBuildInfo, success, pending, failure and unknown-commit tests
- frontend/src/components/LandingPage.test.tsx: version mock renamed to getBackendBuildInfo (lines 5, 13, 30, 31 only)
- e2e/tests/TEST-08_footer_app_version.spec.ts: exact footer text made commit-aware

Not modified: frontend/src/components/LandingPage.tsx.

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; BUG-04 is being planned now and lists no files yet). The map's note names LandingPage.tsx, which TEST-10 does not touch; the real overlap is the test file, where TEST-10 changes only the version mock lines. Compare against BUG-04's manifest: if it lists LandingPage.test.tsx, serialize.
- frontend/src/api/version.ts, frontend/src/api/version.test.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently; fetch timeout in the same client). TEST-10 renames the exported function, so a concurrent CHORE-02 branch would conflict on every line that names getBackendVersion. Serialize.
- No overlap with TEST-03's listed files beyond LandingPage.test.tsx (TEST-03 is merged; listed for completeness by the neighbours call).
