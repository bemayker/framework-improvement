# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: `getBackendVersion()` returns `{ version, commit }`; commit normalized to null when missing, blank or `unknown`
- frontend/src/api/version.test.ts: assertions moved to the object return, commit cases added
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of the commit after the version
- frontend/src/components/AppFooter.test.tsx: success, pending, failure and no-commit paths for the commit
- frontend/src/components/LandingPage.test.tsx: `getBackendVersion` mock value changed to the object shape (one line in `beforeEach`)
- e2e/tests/TEST-08_footer_app_version.spec.ts: exact-text footer assertion accounts for the commit

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.test.tsx may also be modified by BUG-04 (independent, being planned concurrently; it fixes double-submit of the note form and may add or change note-submit tests there). TEST-10 changes only the `getBackendVersion` mock value in `beforeEach`, so a textual conflict is unlikely but possible; serialize the builds or expect a trivial merge. BUG-04's own listed files (NoteForm.tsx, NoteForm.test.tsx, its e2e and UAT files) do not overlap TEST-10.
- frontend/src/components/LandingPage.tsx: TEST-10 does not modify it (the footer is rendered by AppFooter, unchanged in placement), so BUG-04's possible edit there does not overlap.
- frontend/src/api/version.ts, frontend/src/api/version.test.ts and frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 (independent, TEST-08 follow-up: fetch timeout in the version client); serialize if run concurrently.
