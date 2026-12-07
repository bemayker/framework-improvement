# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled Save note button while saving
- frontend/src/components/NoteForm.test.tsx: reproduction and re-enable tests

## Potential conflicts with other independent features
- None on file level. TEST-08 (feature/TEST-08-footer-app-version, PR #1323) lists frontend/src/api/client.ts, frontend/src/api/version.ts, frontend/src/api/version.test.ts, frontend/src/api/notes.ts, frontend/src/components/AppFooter.tsx, frontend/src/components/AppFooter.test.tsx, frontend/src/components/LandingPage.test.tsx and E2E/UAT files; BUG-04 touches none of them. The map's note that BUG-04 might edit frontend/src/components/LandingPage.tsx does not hold: the fix stays inside NoteForm.tsx. NoteForm.tsx imports `createNote` from frontend/src/api/notes.ts, which TEST-08 edits only to import API_BASE_URL from client.ts, so the import BUG-04 relies on is unchanged.
- TEST-10 (wave 4) is flagged on LandingPage.tsx, which BUG-04 no longer edits.
- TEST-12 is flagged for a server-side fix on the notes router, service and repository; this plan is client-side only, so no overlap.
