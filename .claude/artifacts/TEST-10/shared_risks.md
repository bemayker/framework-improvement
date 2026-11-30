# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `getAppVersion()` resolves to version plus a 7-character commit or null
- frontend/src/api/version.test.ts: assertions moved to the new shape, commit cases added
- frontend/src/components/AppFooter.tsx: renders the commit span after the version
- frontend/src/components/AppFooter.test.tsx: success with commit, version alone, pending and failure paths
- frontend/src/components/LandingPage.test.tsx: the `getAppVersion` mock resolves to an object instead of a string
- e2e/tests/TEST-08_footer_app_version.spec.ts: whole-footer equality narrowed to the version span

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, could run concurrently): BUG-04's own file list names only NoteForm.tsx and NoteForm.test.tsx, but a double-submit fix that touches the note-form wiring or its page-level test edits this file too. TEST-10 does not modify frontend/src/components/LandingPage.tsx itself; the map row's LandingPage.tsx warning is therefore not a TEST-10 file overlap, only a same-page render overlap.
- e2e/tests/TEST-10_footer_build_commit.spec.ts and e2e/tests/TEST-08_footer_app_version.spec.ts load `/`, the same page BUG-04's e2e/tests/BUG-04_double_submit_note.spec.ts loads (independent, could run concurrently): no shared file, but a BUG-04 change to the landing page layout or a request it adds on mount could change what these specs wait for.
- frontend/src/api/version.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout on the version client), which changes the same `getAppVersion()` function TEST-10 changes the return type of; serialize if run concurrently.
- frontend/src/components/AppFooter.tsx may also be modified by FEAT-9 (independent, frontend footer build note); serialize if run concurrently.
