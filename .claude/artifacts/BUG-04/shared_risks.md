# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled save button while saving
- frontend/src/components/NoteForm.test.tsx: component tests for the double-submit guard

## Potential conflicts with other independent features
- None on the file level. BUG-04 does not touch frontend/src/components/LandingPage.tsx, frontend/src/components/LandingPage.test.tsx, frontend/src/api/notes.ts, frontend/src/components/AppFooter.tsx or any backend file.
- The feature map flags TEST-08 (footer shows the app version) and TEST-10 as plausibly sharing frontend/src/components/LandingPage.tsx with BUG-04; that flag assumed a fix in the submit wiring, and this plan keeps the fix inside NoteForm, so BUG-04 and TEST-08 can run concurrently. TEST-08's own shared_risks.md was not yet available (neighbours call: files from=none).
- TEST-12 was flagged for a server-side dedupe fix in backend/app/routers/notes.py, note_service.py and note_repository.py; this plan has no server-side change, so there is no overlap.
- No independent item from the neighbours call lists NoteForm.tsx or NoteForm.test.tsx (TEST-04, the only frontend item with listed files, touches AppFooter and LandingPage only).
