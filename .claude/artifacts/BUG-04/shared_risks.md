# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight guard on submit, Save note button disabled while a save is pending
- frontend/src/components/NoteForm.test.tsx: reproduction and settle-and-retry component tests

## Potential conflicts with other independent features
- None on this feature's files: no independent item from the neighbours call (54 rows, 51 independent, 6 with file lists) lists frontend/src/components/NoteForm.tsx, NoteForm.test.tsx or any BUG-04 path.
- frontend/src/components/LandingPage.tsx is flagged on the map against TEST-08 (merged) and TEST-10 (planning concurrently), but this plan does not modify it: the fix is contained in NoteForm, and LandingPage's onCreated already appends one note per successful save. The pair BUG-04 and TEST-10 needs no serialization on this file.
- TEST-12 (and the later notes items) edit backend/app/routers/notes.py, services/note_service.py and repositories/note_repository.py; this plan is client-side only and touches none of them.
- TEST-08 owns frontend/src/components/AppFooter.tsx and frontend/src/api/version.ts, and lists frontend/src/api/notes.ts; this plan touches none of them.
