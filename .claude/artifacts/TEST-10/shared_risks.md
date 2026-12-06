# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: returns the version and the commit cut to 7 characters
- frontend/src/api/version.test.ts: tests for the commit normalization and the new return shape
- frontend/src/components/AppFooter.tsx: renders the short commit after the version
- frontend/src/components/AppFooter.test.tsx: success, version-alone, pending and failure render tests
- e2e/tests/TEST-08_footer_app_version.spec.ts: whole-footer exact assertion narrowed so it holds with a commit

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.tsx is NOT modified by this feature: the map flags it against BUG-04, but `AppFooter` is already rendered there and needs no change, so TEST-10 and BUG-04 do not collide on it.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (TEST-08 follow-up; independent, could run concurrently).
- No independent item's own `shared_risks.md` lists any of this feature's files (neighbours call: 44 independent items, 3 with file lists, none overlapping).
