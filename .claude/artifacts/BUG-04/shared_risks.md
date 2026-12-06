# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard, disabled Save note button while a save is pending
- frontend/src/components/NoteForm.test.tsx: reproduction and regression tests for the double submit

## Potential conflicts with other independent features
- No file listed by an independent item's `shared_risks.md` (TEST-02, TEST-04, TEST-05, TEST-08, TEST-09, BUG-01 are the six with files) overlaps this feature's files; none of them lists NoteForm.tsx or NoteForm.test.tsx.
- frontend/src/components/LandingPage.tsx and LandingPage.test.tsx are NOT touched by this fix, so the map's flagged overlap with TEST-08 and TEST-10 (footer render) does not materialize; TEST-10 (being planned concurrently, footer build commit) can run beside BUG-04.
- backend/app/routers/notes.py, services/note_service.py and repositories/note_repository.py are NOT touched (the fix is client-side), so the map's flagged overlap with TEST-12 (server-side dedupe case) does not materialize.
