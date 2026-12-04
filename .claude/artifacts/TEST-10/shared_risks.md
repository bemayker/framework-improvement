# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `fetchAppVersion` returns `{ version, commit }` (commit cut to 7 characters) instead of a bare version string
- frontend/src/api/version.test.ts: tests follow the new return shape, plus commit cases
- frontend/src/components/AppFooter.tsx: renders the commit span next to the version
- frontend/src/components/AppFooter.test.tsx: tests follow the new return shape, plus success, version-alone, pending and failure paths
- frontend/src/components/LandingPage.test.tsx: the `fetchAppVersion` mock follows the new return shape (`{ version: BACKEND_VERSION, commit: null }`), so the existing footer assertion keeps passing

## Potential conflicts with other independent features
- frontend/src/api/version.ts may also be modified by CHORE-02 (independent, could run concurrently; the map row says CHORE-02 plausibly adds a fetch timeout there and may touch AppFooter.tsx, and its own shared_risks.md lists no files yet)
- frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, could run concurrently)
- frontend/src/components/LandingPage.tsx is named by the TEST-10 and BUG-04 map rows as a shared file, but this plan does not modify it, and BUG-04's own file list (NoteForm.tsx, NoteForm.test.tsx, its E2E spec and UAT files) does not overlap this feature's files: no conflict with BUG-04
- frontend/src/components/AppFooter.tsx is edited by FEAT-9 per its map row (independent; FEAT-9's own file list is empty and its row is not active), so serialize only if FEAT-9 is scheduled
