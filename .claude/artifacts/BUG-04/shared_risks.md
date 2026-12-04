# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard, Save note disabled while saving
- frontend/src/components/NoteForm.test.tsx: double-submit reproduction and disabled/re-enabled tests

## Potential conflicts with other independent features
- None on file level. The map row's warning names frontend/src/components/LandingPage.tsx (shared with TEST-08 and TEST-10); this plan does not modify LandingPage.tsx, because the fix lives entirely in NoteForm.tsx.
- TEST-08 (independent, PR open) changes frontend/src/api/notes.ts and frontend/src/components/LandingPage.test.tsx; BUG-04 touches neither. NoteForm.tsx imports createNote from frontend/src/api/notes.ts, and TEST-08 is described as changing only where API_BASE_URL comes from (not verified here: another item's diff is not read), so the two should merge in either order as long as createNote keeps its signature.
- TEST-03 (upstream, merged) owns e2e/tests/TEST-03_simple_note_form.spec.ts; BUG-04 adds its own spec file and leaves that one unchanged.
