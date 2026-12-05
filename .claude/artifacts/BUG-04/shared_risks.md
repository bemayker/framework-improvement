# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled submit button while saving
- frontend/src/components/NoteForm.test.tsx: double-submit reproduction tests and unlock-after-settle tests

## Potential conflicts with other independent features
- None from the neighbours call: no independent item lists `frontend/src/components/NoteForm.tsx` or `NoteForm.test.tsx` (6 items carry file lists; TEST-08, TEST-04 and BUG-01 touch other frontend or backend files only).
- The map row's warning about `frontend/src/components/LandingPage.tsx` (shared with TEST-08 and TEST-10) no longer applies: the fix is confined to NoteForm, and LandingPage is not modified. TEST-08 has already merged (8760b8af).
- The map row's warning about TEST-12 (notes router, service and repository) does not apply: the fix is client-side only, with no backend change.
