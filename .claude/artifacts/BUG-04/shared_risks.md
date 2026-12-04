# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled "Save note" button
- frontend/src/components/NoteForm.test.tsx: reproduction and disabled-state tests

## Potential conflicts with other independent features
- None on file paths. No neighbour lists NoteForm.tsx or NoteForm.test.tsx (neighbours call: 51 independent items, 6 with file lists: TEST-02, TEST-04, TEST-05, TEST-08, TEST-09, BUG-01).
- The map row's warning that BUG-04 "plausibly" edits frontend/src/components/LandingPage.tsx does not hold for this plan: the fix lives entirely in NoteForm, and LandingPage.tsx and LandingPage.test.tsx are not touched. That leaves BUG-04 disjoint from TEST-10 (planned concurrently, footer and LandingPage area) and from TEST-08 (merged; it edited LandingPage.test.tsx).
- TEST-12 is not a conflict: the fix is client-side, so backend/app/routers/notes.py, note_service.py and note_repository.py are unchanged.
- e2e/tests/TEST-03_simple_note_form.spec.ts drives the same form but is not edited; its single-click flows remain valid with the guard in place.
