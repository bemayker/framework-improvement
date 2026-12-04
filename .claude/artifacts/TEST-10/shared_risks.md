# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion` returns the version with a normalized commit instead of the version string alone
- frontend/src/api/version.test.ts: client tests follow the new return shape; commit normalization tests added
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of the commit next to the version
- frontend/src/components/AppFooter.test.tsx: mocks follow the new shape; success-with-commit and unusable-commit tests added
- frontend/src/components/LandingPage.test.tsx: the `fetchBackendVersion` mock value follows the new shape (test only; `LandingPage.tsx` is not modified)
- e2e/tests/TEST-08_footer_app_version.spec.ts: the exact footer assertion accepts an optional commit suffix

## Potential conflicts with other independent features
- frontend/src/api/version.ts may also be modified by CHORE-02 (independent, could run concurrently; feature_map flags a fetch timeout there)
- frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently)
- frontend/src/components/LandingPage.test.tsx is also listed by TEST-03 (independent per the neighbours call; its own row is complete, so no live conflict)
- No overlap with BUG-04: its files are frontend/src/components/NoteForm.tsx, frontend/src/components/NoteForm.test.tsx and its own UAT files, none of which this feature touches, and this feature does not modify frontend/src/components/LandingPage.tsx (the map's flagged TEST-10 and BUG-04 overlap does not materialize)
- Any future item that changes the footer text must keep the footer specs tolerant of the optional commit suffix (`TEST-08_footer_app_version.spec.ts`, `TEST-10_footer_build_commit.spec.ts`); FEAT-6 and FEAT-9 are flagged on AppFooter.tsx in the map
