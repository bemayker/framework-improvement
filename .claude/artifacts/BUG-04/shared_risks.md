# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled Save note button while a save is pending
- frontend/src/components/NoteForm.test.tsx: reproduction and disabled or re-enabled state tests

## Potential conflicts with other independent features
- None found. The neighbours call (54 rows, 51 independent, 6 with file lists) shows no independent item listing `frontend/src/components/NoteForm.tsx` or `NoteForm.test.tsx`.
- The map row's warning that BUG-04 "plausibly" edits `frontend/src/components/LandingPage.tsx` (shared with TEST-08 and TEST-10) does not hold for this plan: the fix stays inside `NoteForm.tsx`, and `LandingPage.tsx`, `LandingPage.test.tsx`, `frontend/src/api/notes.ts` and `frontend/src/api/baseUrl.ts` are untouched, so BUG-04 and TEST-10 need not be serialized on those files.
- The TEST-12 note about a server-side dedupe fix does not apply: no backend file is touched.
