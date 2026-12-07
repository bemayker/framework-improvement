# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `getBackendVersion` replaced by `getBackendBuildInfo` returning version and commit
- frontend/src/api/version.test.ts: cases retargeted and commit cases added
- frontend/src/components/AppFooter.tsx: renders the 7-character commit next to the version
- frontend/src/components/AppFooter.test.tsx: success, pending, failure and unusable-commit cases
- frontend/src/components/LandingPage.test.tsx: version-client mock renamed to `getBackendBuildInfo`

## Potential conflicts with other independent features
- None by file among the independent items that list files (TEST-02, TEST-03, BUG-01, BUG-04): BUG-04 lists frontend/src/components/NoteForm.tsx and NoteForm.test.tsx plus its own UAT files, disjoint from this list. frontend/src/components/LandingPage.tsx (the map row's BUG-04 warning) is not modified by this item; only LandingPage.test.tsx is, which BUG-04 does not list.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up, lists no files yet; the map row flags the same pair). Serialize if CHORE-02 is ever scheduled.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, footer build note, lists no files; map row says it edits AppFooter.tsx). Serialize if scheduled.
- frontend/src/components/LandingPage.test.tsx was also listed by TEST-03 (independent, already merged); no concurrent risk.
