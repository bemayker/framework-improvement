# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task's description is empty; the title is the whole report.)

## Acceptance Criteria
- [ ] Submitting the note form twice in quick succession (a double click on "Save note", or a click followed by Enter) while the first save is still in flight sends exactly one create request, so the note is stored and listed once.
- [ ] While a save is in flight, the "Save note" button is disabled.
- [ ] Once the save settles, success or failure, the "Save note" button is enabled again, so a further note (or a retry after a failure) can be saved.

Assumption (scope change, recorded per `user_story_alignment.md`): the description is empty, so the three criteria above are derived from the title. The defect is treated as a client-side double submit from one form. Server-side de-duplication of identical note text is out of scope, because two notes with the same text are legitimate, and two separate tabs are out of scope.

## Plan Overview
Frontend-only fix in `frontend/src/components/NoteForm.tsx`. Today `handleSubmit` awaits `createNote` with no in-flight guard, so a second submit event fired before the first request resolves issues a second `POST /api/notes`, and the backend stores both. The fix adds an in-flight guard that is checked synchronously at the top of `handleSubmit` (a `useRef` flag, so two submit events dispatched in the same tick cannot both pass a stale state read) plus an `isSaving` state that renders the button `disabled` while the save is in flight. The guard is released in a `finally`, so both success and failure re-enable the form. No backend, API client or routing change.

Reproduction: `npm --prefix frontend test -- src/components/NoteForm.test.tsx`. The new test `sends one create request when the form is submitted twice while saving` drives the form's submit entry point twice against a pending `createNote` mock; it fails on current main (two calls) and passes after the fix (one call). Local and automated, no browser or backend needed.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight guard via `useRef<boolean>`, `isSaving` state, `disabled={isSaving}` on the `note-submit` button, disabled button style, guard released in `finally`); `frontend/src/components/NoteForm.test.tsx` (reproduction and state tests).
- Routes: none.
- State management: local component state only. `savingRef` (useRef) is the synchronous gate read and set at the top of `handleSubmit` after the empty-text check; `isSaving` (useState) mirrors it for rendering. The empty-note validation path is unchanged and never sets the guard.
- Design reference notes: AI freestyle. Disabled "Save note": same size and colours as the enabled button, opacity 0.6, cursor not-allowed; label text unchanged ("Save note").

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged. The form keeps calling the existing `createNote(text)` client in `frontend/src/api/notes.ts`, which issues `POST /api/notes` with body `{"text": "..."}` and receives `201` with `{"id": 7, "text": "Buy milk"}`. This item sends that request at most once per in-flight save.

## Technology Selection
- In-flight guard: chose React's built-in `useRef` and `useState` (already installed) over a debounce or throttle dependency, because a debounce is time-based and still lets a slow second submit through, while a flag held for the lifetime of the request covers the need exactly in a few lines.
- Disabled button: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS click blocker, because the platform already stops clicks and implicit Enter submission on a disabled submit button and exposes the state to assistive tech.
- Tests: chose the installed Vitest, Testing Library and Playwright; no new dependency.

## File Manifest
<!--
  Phase tags: [0S]=Infrastructure Scaffolding, [A]=Frontend Plan, [B]=Backend Plan, [C]=API Integration Plan, [D]=Testing Strategy, [G]=Acceptance Test Outline, [Docs]=-
-->
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser spec that double-clicks "Save note" and asserts one POST and one stored list item
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (useRef plus isSaving state), disabled submit button while saving, guard released in finally
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test for the double submit, plus disabled-while-saving and re-enabled-after-settle tests

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither README.md nor docs/DEVELOPMENT.md needs an edit. `frontend/src/api/notes.ts` and `frontend/src/components/LandingPage.test.tsx` are not touched by this item.

## Testing Strategy
- Unit tests: NoteForm component behaviour with `createNote` mocked (pending promise held open by the test, then resolved or rejected).
  - Directory: beside the code, `frontend/src/components/` (project-standards Layout: tests beside the code)
  - Naming: `NoteForm.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6).
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: one spec for criterion 1, double-clicking "Save note" against the real backend and asserting one POST and one stored note after reload.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus one edge case (a failed save re-enables the button and keeps the text).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A double submit while the first save is in flight sends one create request and stores the note once | E2E | `stores a note once when Save note is double-clicked`, `sends one create request when the form is submitted twice while saving` | — |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables Save note while a save is in flight` | verifying it needs no navigation: it is the button's disabled attribute during a pending mocked save, observable in the component test |
| 3 | "Save note" is enabled again after the save settles, success or failure | Unit | `re-enables Save note after a successful save`, `re-enables Save note and keeps the text after a failed save` | verifying it needs no navigation: it is component state after a resolved or rejected mocked save |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Double submit stores the note once | Open `/`, wait for the mount GET, record POST /api/notes requests, fill a unique text, `dblclick` on `note-submit`, wait for the 201, assert exactly one POST recorded, reload and assert exactly one list item with that text | Given the landing page When I double-click "Save note" on a new note Then the note appears once in the list, also after reload |
| 2 | Button disabled while saving | covered at Unit, see Criterion coverage | Given a slow save When I click "Save note" Then the button is greyed out until the save finishes |
| 3 | Button re-enabled after settle | covered at Unit, see Criterion coverage | Given a save that finished When I look at the form Then "Save note" is clickable again |

## Manual verification plan
### Criterion 1: a double submit stores the note once
Prerequisites: the app stack is running (frontend at http://localhost:5183, backend reachable), browser DevTools open on the Network tab filtered to `notes`.
1. Navigate to `/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the current list.
2. Type `Double click check 1` in the "New note" field → the text appears in the field.
3. Double-click "Save note" quickly → exactly one `POST /api/notes` row appears in the Network tab, and `Double click check 1` appears once in the list.
4. Reload the page → `Double click check 1` is still listed exactly once.
5. Type `Enter check 1`, click "Save note" and press Enter immediately → one `POST /api/notes` row, and `Enter check 1` appears once.
6. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed test and the command exits 0.

### Criterion 2: "Save note" is disabled while saving
Prerequisites: as above, with DevTools Network throttling set to "Slow 3G".
1. On `/`, type `Slow save check` in the "New note" field → the text appears.
2. Click "Save note" once → the button turns semi-transparent with a not-allowed cursor, and clicking it again does nothing (no second `POST /api/notes` row).
3. Wait for the request to finish → `Slow save check` appears once in the list.

### Criterion 3: "Save note" is enabled again after the save settles
Prerequisites: as above, throttling back to "No throttling".
1. On `/`, type `Re-enable check` and click "Save note" → the note is listed and the field is empty; the button is fully opaque again.
2. Type `Second note after re-enable` and click "Save note" → it saves and is listed, proving the button works again.
3. Stop the backend (or set DevTools to "Offline"), type `Failing save`, click "Save note" → the message "The note could not be saved. Please try again." appears, `Failing save` stays in the field, and the button is enabled again.
4. Restore the backend (or go back online) and click "Save note" → `Failing save` is saved and listed once.
