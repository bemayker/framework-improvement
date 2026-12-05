# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchBackendVersion` resolves to `{ version, commit }` instead of a string
- frontend/src/api/version.test.ts: assertions moved to the object shape; commit cases added
- frontend/src/components/AppFooter.tsx: appends the first 7 characters of a usable commit after the version
- frontend/src/components/AppFooter.test.tsx: success, pending and failure paths with the commit
- frontend/src/components/LandingPage.test.tsx: mocked `fetchBackendVersion` return value only (object shape); no test added or removed

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): TEST-10 changes only the version mock's return value near the top of the file; a BUG-04 double-submit test would add a hunk elsewhere. TEST-10 does not touch frontend/src/components/LandingPage.tsx, NoteForm.tsx, frontend/src/api/notes.ts or baseUrl.ts, so the map's LandingPage.tsx flag does not apply to this plan.
- frontend/src/api/version.ts, frontend/src/api/version.test.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up, could run concurrently): serialize if both run.
- frontend/src/components/LandingPage.test.tsx was listed by TEST-03 (independent per the neighbours call, already merged): no concurrent risk.
