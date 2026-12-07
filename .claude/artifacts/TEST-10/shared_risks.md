# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: read and normalize the `commit` field, cut to 7 characters; `getAppVersion` resolves `{ version, commit }` or null
- frontend/src/api/version.test.ts: tests for the new return shape and the commit cases
- frontend/src/components/AppFooter.tsx: render the short commit in an `app-commit` span after the version
- frontend/src/components/AppFooter.test.tsx: success-with-commit, version-without-commit, pending and failure cases
- frontend/src/components/LandingPage.test.tsx: `getAppVersion` mock moved to the new `{ version, commit }` return shape

## Potential conflicts with other independent features
- frontend/src/api/version.ts may also be modified by CHORE-02 (independent, TEST-08 follow-up: a fetch timeout in the same client; could run concurrently)
- frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently)
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note; could run concurrently)
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, double-submit of a note; a client-side fix would plausibly add a test to this file; could run concurrently). The feature map already flags BUG-04 and TEST-10 on `frontend/src/components/LandingPage.tsx`; this plan does not modify LandingPage.tsx itself, nor `frontend/src/api/notes.ts`, but it does now share LandingPage.test.tsx, so serialize if both run concurrently.
- frontend/src/components/LandingPage.test.tsx is also listed by TEST-03 (complete), so no concurrent conflict.
