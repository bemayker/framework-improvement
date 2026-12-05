# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled Save note button while a save is pending
- frontend/src/components/NoteForm.test.tsx: unit tests for the double submit, the disabled state and re-submitting after a failure

BUG-04 does NOT modify frontend/src/components/LandingPage.tsx or LandingPage.test.tsx, frontend/src/api/notes.ts, or any backend file (the fix is client-side only).

## Potential conflicts with other independent features
- No file overlap found. The neighbours call (rows=54, independent=51, with-files=6) lists files for TEST-02, TEST-04, TEST-05, TEST-08, TEST-09 and BUG-01; none lists NoteForm.tsx, NoteForm.test.tsx or any BUG-04 path. TEST-04 and TEST-08 list LandingPage.tsx or LandingPage.test.tsx, which BUG-04 does not touch.
- TEST-10 (held behind BUG-04 on LandingPage.tsx): no conflict, BUG-04 does not edit that file; the map's "plausibly edits LandingPage.tsx" note on BUG-04 can be dropped.
- TEST-12 (notes router, service and repository "if the fix is server-side"): no conflict, the fix is client-side and touches no backend file.
