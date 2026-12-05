# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard (ref plus isSaving state), disabled submit button while a save is in flight
- frontend/src/components/NoteForm.test.tsx: reproduction test and guard-release tests added; existing tests unchanged

## Potential conflicts with other independent features
- frontend/src/components/LandingPage.tsx is NOT modified by this feature. The feature_map.md flags with TEST-08 (merged) and TEST-10 on that file assumed the fix might touch the note-form submit wiring there; this plan keeps the guard inside NoteForm, so the overlap with TEST-10 is cleared, provided TEST-10's own plan does not list NoteForm.tsx or NoteForm.test.tsx. TEST-10's shared_risks.md lists no files yet (neighbours call: files from=none), so compare once its plan lands.
- No backend file is modified, so the flagged overlap with TEST-12 (notes router, service and repository, only if the fix were server-side) does not arise.
- No other independent item from the neighbours call lists NoteForm.tsx, NoteForm.test.tsx or any of the new files above.
