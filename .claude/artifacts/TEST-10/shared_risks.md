# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchVersion()` returns `{ version, commit } | null` instead of a string
- frontend/src/api/version.test.ts: expectations move to the object shape; commit normalisation tests
- frontend/src/components/AppFooter.tsx: renders the short commit after the version
- frontend/src/components/AppFooter.test.tsx: success, pending and failure paths with the commit
- frontend/src/components/LandingPage.test.tsx: the `fetchVersion` mock returns the object shape (LandingPage.tsx is not modified)

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; note form double submit). TEST-10 changes only the `fetchVersion` mock value (lines 12-17 and 34); LandingPage.tsx is not in TEST-10's manifest, so the map's LandingPage.tsx warning does not apply to TEST-10.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently; TEST-08 follow-up, fetch timeout).
- e2e/tests/TEST-08_footer_app_version.spec.ts is NOT modified, but its exact `Task Notes v{version}` assertion holds only while the backend reports commit `unknown` (CI and the default compose stack leave BUILD_COMMIT unset); a stack built with BUILD_COMMIT set would fail it.
