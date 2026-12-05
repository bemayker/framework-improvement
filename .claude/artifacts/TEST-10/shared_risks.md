# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: getBackendVersion becomes getBackendBuild, returning the version and the 7-character commit
- frontend/src/components/AppFooter.tsx: renders the short commit after the version
- frontend/src/components/AppFooter.test.tsx: mock and cases moved to getBackendBuild, commit cases added
- frontend/src/api/version.test.ts: cases moved to getBackendBuild, commit cases added
- frontend/src/components/LandingPage.test.tsx: its version-client mock switched to getBackendBuild

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently; the map flags LandingPage.tsx for the pair, and a BUG-04 fix to note submit wiring plausibly touches this test file; TEST-10 does not edit LandingPage.tsx itself)
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently; the map flags both files for the pair)
