# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight guard on submit, "Save note" disabled while a save is in flight
- frontend/src/components/NoteForm.test.tsx: reproduction and criterion tests for the double submit

## Potential conflicts with other independent features
- None on file level. The map row's warning that BUG-04 plausibly edits frontend/src/components/LandingPage.tsx does not hold for this plan: the fix stays inside NoteForm, so BUG-04 shares no file with TEST-08 (frontend/src/api/notes.ts, frontend/src/components/LandingPage.test.tsx, frontend/src/components/AppFooter.tsx and the version client), TEST-10 (footer and LandingPage area) or TEST-12 (notes router, service and repository; this fix is client-side, so none of those is touched).
- Indirect only: frontend/src/components/LandingPage.test.tsx (TEST-08) renders NoteForm through LandingPage; a NoteForm change that kept the button enabled-by-default and the same test ids leaves those tests unaffected, which this plan does.
