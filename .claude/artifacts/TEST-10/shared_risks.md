# Shared Risk Analysis, TEST-10

## Files this feature will create
- e2e/tests/TEST-10_footer_build_commit.spec.ts
- e2e/uat/scenarios/TEST-10_footer_build_commit.feature
- e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
- .claude/artifacts/TEST-10/uat_script.md

## Existing files this feature will modify
- frontend/src/api/version.ts: getBackendVersion resolves to { version, commit } instead of a bare string
- frontend/src/api/version.test.ts: assertions for the new return shape and null-commit cases
- frontend/src/components/AppFooter.tsx: renders the first 7 characters of a usable commit after the version
- frontend/src/components/AppFooter.test.tsx: commit success, pending, failure and unknown-commit tests
- frontend/src/components/LandingPage.test.tsx: getBackendVersion mock resolves { version, commit: null } instead of a bare string (one line in beforeEach)

## Potential conflicts with other independent features
- frontend/src/api/version.ts may also be modified by CHORE-02 (independent, could run concurrently; the feature map names a fetch timeout there)
- frontend/src/components/AppFooter.tsx may also be modified by CHORE-02 and FEAT-9 (independent, could run concurrently)
- frontend/src/components/LandingPage.test.tsx was last listed by TEST-03 (complete); BUG-04 (independent, building concurrently) lists no files and its dispatched set (NoteForm.tsx, NoteForm.test.tsx, its E2E spec and UAT files) excludes it, but the map's warning says BUG-04 plausibly edits the note-form submit wiring on the landing page, so a BUG-04 edit to the landing page test's submit cases would share the file in a different hunk
- No overlap with BUG-04 on NoteForm.tsx, NoteForm.test.tsx, its E2E spec or UAT files, and TEST-10 does not touch frontend/src/components/LandingPage.tsx, which the map's warning named for this pair
- No overlap with TEST-02 or BUG-01, the other independent items whose files are listed
