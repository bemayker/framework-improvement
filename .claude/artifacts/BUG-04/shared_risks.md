# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight guard on submit, disabled button while saving
- frontend/src/components/NoteForm.test.tsx: double-submit reproduction and button-state tests

## Potential conflicts with other independent features
- No file overlap with TEST-08 (in flight: frontend/src/api/notes.ts, frontend/src/components/AppFooter.tsx, frontend/src/components/LandingPage.test.tsx, frontend/src/api/baseUrl.ts and version.ts): BUG-04 edits none of them. The map row's plausible LandingPage.tsx overlap does not materialize: the fix stays inside NoteForm.
- No file overlap with TEST-10 (AppFooter.tsx): BUG-04 does not edit it.
- No file overlap with TEST-12, TEST-14, TEST-15, FEAT-2 or FEAT-3 (backend notes router, service, repository): the fix is client-side only.
- Behavioural note, not a file conflict: TEST-08 changes how frontend/src/api/notes.ts builds its base URL; NoteForm imports createNote from that module but BUG-04 does not change the import or the client, so the two merge cleanly in either order.
