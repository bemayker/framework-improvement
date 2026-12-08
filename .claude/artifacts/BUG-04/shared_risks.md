# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight guard on submit, disabled Save note button while saving
- frontend/src/components/NoteForm.test.tsx: unit cases for the double-submit guard and the re-enable after success or failure

## Potential conflicts with other independent features
No independent item lists either modified file. Checked against the neighbours call (51 independent items, 6 with file lists) and against TEST-08's open PR #1362, which edits frontend/src/api/notes.ts (moving API_BASE_URL to the new frontend/src/api/baseUrl.ts), frontend/src/components/AppFooter.tsx and frontend/src/components/LandingPage.test.tsx: BUG-04 touches none of those three files, nor frontend/src/components/LandingPage.tsx, which the feature map row flagged as a plausible overlap with TEST-08 and TEST-10. The fix calls the existing `createNote` export unchanged, so TEST-08's move of the base URL inside notes.ts does not affect it. TEST-12 and its notes successors edit the backend notes router, service and repository; BUG-04 is client-side only and touches none of them.
