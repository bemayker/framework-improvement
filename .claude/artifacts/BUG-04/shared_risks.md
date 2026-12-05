# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard, disabled "Save note" while saving
- frontend/src/components/NoteForm.test.tsx: double-submit, disabled-state and re-enable tests

## Potential conflicts with other independent features
- No file overlap with TEST-08 (independent, being built concurrently). TEST-08 edits frontend/src/components/AppFooter.tsx, AppFooter.test.tsx, frontend/src/api/notes.ts (plus new apiBaseUrl.ts, version.ts, version.test.ts), frontend/src/components/LandingPage.test.tsx and the TEST-04/TEST-08 e2e and UAT files; BUG-04 touches none of them. The map row's warning about frontend/src/components/LandingPage.tsx does not materialize: this plan does not edit LandingPage.tsx (neither does TEST-08's branch).
- Adjacency, not a conflict: NoteForm.tsx imports `createNote` from frontend/src/api/notes.ts, which TEST-08 modifies (base URL extraction). NoteForm.test.tsx mocks that module, and BUG-04 relies only on the `createNote(text): Promise<Note>` signature; if TEST-08 changes that signature, the second branch to merge rebases onto it. The new BUG-04 E2E spec and TEST-08's spec both run against the same landing page but use unique note text and touch disjoint elements.
- TEST-10 (wave 4) is named on the map row as sharing frontend/src/components/LandingPage.tsx; BUG-04 does not edit that file, and the neighbours call lists no files for TEST-10, so no overlap is known.
- TEST-12 (notes router, service, repository) would overlap only if this fix were server-side; it is client-side, so no overlap.
