# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled "Save note" button
- frontend/src/components/NoteForm.test.tsx: regression tests for the double submit and the button state

## Potential conflicts with other independent features
No independent item from the neighbours call lists `NoteForm.tsx` or `NoteForm.test.tsx` (6 items with files: TEST-02, TEST-04, TEST-05, TEST-08, TEST-09, BUG-01; none overlap). The map row's flag on `frontend/src/components/LandingPage.tsx` (shared with TEST-08 and TEST-10) does not apply: this fix stays inside `NoteForm` and does not edit `LandingPage.tsx`, `AppFooter.tsx`, `version.ts`, `baseUrl.ts` or `notes.ts`. The map row's server-side note (TEST-12 on the notes router, service and repository) does not apply either: no backend file is touched.
