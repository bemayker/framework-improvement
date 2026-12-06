# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled "Save note" button while a save is pending
- frontend/src/components/NoteForm.test.tsx: reproduction and guard tests

## Potential conflicts with other independent features
- No independent item's listed files overlap this feature's files. The map row's caution about frontend/src/components/LandingPage.tsx (shared with TEST-08 and TEST-10) does not apply: the fix stays inside NoteForm and leaves LandingPage.tsx and LandingPage.test.tsx untouched. TEST-10 (planned concurrently, footer build commit) lists no files yet; its expected footprint is AppFooter.tsx and the version client, disjoint from NoteForm.
- TEST-12 (notes router, service, repository) would only overlap a server-side fix; this plan is client-side only, so there is no overlap.
