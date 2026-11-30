# Shared Risk Analysis, BUG-04

## Files this feature will create
- e2e/tests/BUG-04_double_submit_note.spec.ts
- e2e/uat/scenarios/BUG-04_double_submit_note.feature
- e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md
- .claude/artifacts/BUG-04/uat_script.md

## Existing files this feature will modify
- frontend/src/components/NoteForm.tsx: in-flight submit guard and disabled "Save note" while saving
- frontend/src/components/NoteForm.test.tsx: double-submit reproduction and regression tests

## Potential conflicts with other independent features
- No direct file overlap with TEST-08 (PR #1087, branch feature/TEST-08-footer-app-version, in flight). Its listed files are frontend/src/api/baseUrl.ts, frontend/src/api/version.ts, frontend/src/api/version.test.ts, frontend/src/api/notes.ts, frontend/src/components/AppFooter.tsx, frontend/src/components/AppFooter.test.tsx, frontend/src/components/LandingPage.test.tsx and TEST-04/TEST-08 e2e and UAT files; BUG-04 edits none of them. The map row's predicted overlap on frontend/src/components/LandingPage.tsx does not materialize: this plan leaves LandingPage.tsx and its onCreated wiring untouched.
- Indirect dependency on TEST-08: NoteForm.tsx imports createNote from frontend/src/api/notes.ts, which TEST-08 rewrites to read its base URL from frontend/src/api/baseUrl.ts. createNote's signature is unchanged there and NoteForm.test.tsx mocks the whole module, so no conflict is expected; the build should still run after TEST-08 merges (decisions.md already serializes it) and run the E2E spec against the merged notes.ts.
- frontend/src/components/LandingPage.tsx may also be modified by TEST-10 (independent, could run concurrently) per its map row; BUG-04 no longer touches it, so the pair is file-disjoint.
- backend/app/routers/notes.py, services/note_service.py and repositories/note_repository.py are not touched (the fix is client-side), so TEST-12, TEST-14, TEST-15, CHORE-04, FEAT-2 and FEAT-3 are file-disjoint from BUG-04.
