# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> Saving a note twice quickly stores it twice
>
> (The tracker description is empty, verified by the dispatching session. There are no human comments: 0 human, 67 framework notes skipped. There is no `docs/diagnose/BUG-04.md`: the `docs/diagnose/` directory does not exist on main at d6d6356f. The scope below is derived from the title and from the code on main, and every assumption is recorded under `## Re-Plan Feedback`.)

## Acceptance Criteria
- [ ] 1. Submitting one note twice in quick succession (a double click on "Save note", or Enter followed by a click, before the first save returns) sends exactly one `POST /api/notes`, stores exactly one note, and shows that note once in the "Saved notes" list.
- [ ] 2. While a save is in progress, the "Save note" button is disabled, so the in-flight state is visible to the user.
- [ ] 3. Once the save finishes, the form accepts a new submission: after a success the input is cleared and the button is enabled again; after a failure the existing error message is shown, the typed text is kept and the button is enabled again so the user can retry. A deliberate second save of the same text after the first one finished is stored as a second note.
- [ ] 4. The existing note form behaviour is unchanged: an empty or whitespace-only note shows the validation message and sends no request, the text is trimmed before saving, and a failed save shows the error message.

## Re-Plan Feedback
- Comment (tracker): none. The tracker description is empty and there are no human comments (decisions.md: "0 human, 67 mayker-dev notes skipped"). → Addressed by: deriving the criteria from the title and the code, with the assumptions below.
- Assumption (scope, derived): the defect is the client sending two requests for one user intent. On main, `frontend/src/components/NoteForm.tsx` `handleSubmit` awaits `createNote` with no in-flight guard and the submit button is never disabled, so a second click or Enter during the pending request issues a second `POST /api/notes`, and `LandingPage` appends both returned notes. → Addressed by: a client-side in-flight guard (criteria 1 and 2).
- Assumption (no server-side deduplication): the backend keeps accepting identical note texts as separate notes. Two notes with the same text can be a legitimate user intent, and an idempotency key or a uniqueness constraint would be new API surface the title does not ask for (user_story_alignment.md Section 3). → Addressed by: no backend changes; criterion 3's last sentence pins the deliberate-repeat behaviour so the fix cannot over-correct into dropping real saves. Side effect: BUG-04 does not touch `backend/app/routers/notes.py`, `note_service.py` or `note_repository.py`, so it does not overlap TEST-12.
- Assumption (visible state): the button keeps its label "Save note" while disabled; only the `disabled` attribute and a dimmed style change. A "Saving..." label would be new copy the item does not ask for. → Addressed by: criterion 2 names the disabled state only.
- Assumption (reproduction): the defect reproduces locally and deterministically at unit level by holding the `createNote` promise open and submitting twice; on main that test sees two calls. → Addressed by: the reproduction test named under `## Testing Strategy`, which fails on main and passes after the fix.
- Concurrency (dispatch prompt): TEST-08 is in flight and edits `frontend/src/api/notes.ts`, `frontend/src/components/AppFooter.tsx` and `frontend/src/components/LandingPage.test.tsx`; TEST-10 edits `AppFooter.tsx`. → Addressed by: BUG-04 touches none of those files, and not `LandingPage.tsx` either (the map row's plausible overlap does not materialize: the fix lives inside `NoteForm`). See the File Manifest's prose line.

## Plan Overview
A frontend-only fix in the note form component. `NoteForm` gains an in-flight guard: a `useRef` flag checked and set synchronously at the top of `handleSubmit` (after the empty-note check), so a second submit event that arrives before React re-renders is dropped, and an `isSaving` state that disables the submit button for the duration of the request. Both are reset in a `finally` block, so success and failure both re-enable the form. The API client, the landing page, the list and the backend are unchanged. Tests: a unit reproduction in `NoteForm.test.tsx` plus state tests, and one Playwright spec that double-clicks against a deliberately delayed `POST /api/notes`.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (modify only). Add `const isSubmittingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`: keep `event.preventDefault()` and the empty-note validation first (an empty submit must still show the message and never lock the form); then `if (isSubmittingRef.current) return;`, set the ref to `true` and `setIsSaving(true)`; wrap the existing `try/catch` around `createNote` in `try { ... } finally { isSubmittingRef.current = false; setIsSaving(false); }`. On the button: `disabled={isSaving}`, and merge a disabled style (see design notes). A short comment states why the ref exists alongside the state: the state disables the button only after a re-render, and the ref closes the gap for a second event in the same tick (Enter plus click).
- Routes: none.
- State management: local component state (`useState`) plus a `useRef` guard inside `NoteForm`; no change to `LandingPage`'s notes state.
- Design reference notes: AI freestyle. Disabled "Save note" button: the existing `buttonStyle` plus `opacity: 0.6` and `cursor: "not-allowed"` while `isSaving` is true; every other value unchanged (padding 0.5rem 1rem, font-size 1rem, weight 600, color #ffffff, background #1a1a1a, radius 0.375rem).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged, recorded for reference: the form still calls the existing internal endpoint, now at most once per submission.
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight guard: chose the native `disabled` attribute on the existing `<button type="submit">` (rung 2; a disabled default button also blocks implicit Enter submission per the HTML form rules) plus a React `useRef` flag from the already-installed `react` (rung 3), over a debounce or throttle helper (lodash is not installed, and a time window would both delay a real save and still let a slow second request through) and over server-side deduplication (new API surface, see Re-Plan Feedback).
- No new dependency, module or component is introduced; the only net-new files are tests and UAT artifacts.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright spec that delays `POST /api/notes`, double-clicks "Save note", and asserts one request, one list item and one stored note after reload; plus the deliberate-repeat edge case
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per acceptance criterion plus the edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (`useRef` flag and `isSaving` state), `disabled` button with dimmed style, reset in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test (two submits before the save resolves send one request) and the disabled and re-enabled state tests

Concurrency statement: BUG-04 touches none of TEST-08's in-flight files (`frontend/src/api/notes.ts`, `frontend/src/components/AppFooter.tsx`, `frontend/src/components/LandingPage.test.tsx`), none of TEST-10's (`AppFooter.tsx`), and not `frontend/src/components/LandingPage.tsx` or any backend notes file. Its only source overlap candidates are `NoteForm.tsx` and `NoteForm.test.tsx`, which no in-flight item lists.
No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (the file's existing `vi.mock("../api/notes")`). The reproduction holds the mock's promise open with a manually resolved deferred, calls `fireEvent.submit(screen.getByTestId("note-form"))` twice (a form submit bypasses the disabled button, which is exactly the Enter-plus-click race), then asserts `createNoteMock` was called once; after resolving, `onCreated` was called once. On main this test fails with two calls, which is the local reproduction the build can run (`npm --prefix frontend test`). State tests assert `toBeDisabled()` while pending and `toBeEnabled()` after resolve and after reject.
  - Directory: beside the component, `frontend/src/components/` (project-standards.md Layout and Naming; the backend unit directory in CLAUDE.md does not apply to frontend tests)
  - Naming: `NoteForm.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (testing_standards.md Section 6), and the backend deliberately keeps storing identical texts.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: criterion 1 through the real UI and backend. The spec intercepts `POST /api/notes` with `page.route`, holds the request until after the double click (`dblclick()` on `note-submit`), then `route.continue()`s it; it records POST requests with the same exact-path matcher TEST-03's spec uses (the Vite module URL `src/api/notes.ts` contains the same substring), asserts exactly one, asserts the unique note text appears once in `note-list`, reloads and asserts it still appears once (proving one row stored). Edge case: save a text, wait for the 201 and the re-enabled button, save the same text again, and assert two list items, so deliberate repeats are not swallowed. Unique note text per test (`randomUUID`), no fixed waits.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one Gherkin scenario per criterion plus the deliberate-repeat edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | One quick double submission sends one request, stores one note and shows it once | E2E | `stores one note when Save note is double-clicked before the save returns`, `sends one save request when the form is submitted twice before the save returns` | — |
| 2 | The "Save note" button is disabled while a save is in progress | Unit | `disables the Save note button while a save is in progress` | verifying it needs no navigation: it is the button's disabled attribute during a pending promise, which the unit test holds open deterministically while a browser test would race the network |
| 3 | After the save finishes the form accepts a new submission (success clears and re-enables, failure keeps text and error and re-enables, a deliberate repeat is stored again) | Unit | `re-enables the Save note button after a save succeeds`, `re-enables the Save note button and keeps the text after a save fails`, `stores a second note when the same text is saved again after the first save finished` | verifying it needs no navigation: it is component state after a resolved or rejected promise; the last id is the E2E edge-case spec, which also exercises it end to end |
| 4 | Existing note form behaviour is unchanged | Unit | `shows a validation message and makes no API call when the note is empty`, `treats a whitespace-only note as empty and makes no API call`, `trims surrounding whitespace before saving`, `shows an error message and keeps the text when saving fails` | verifying it needs no new navigation: these are the existing unit tests, and TEST-03's existing E2E specs still cover the same behaviour in the browser |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | One quick double submission stores one note | Delay `POST /api/notes` with `page.route`, double-click `note-submit`, release, assert one POST, one list item with the text, one after reload | Given the landing page is open and saving is slow, When I type a note and double-click "Save note", Then the note appears once and still appears once after a reload |
| 2 | Button disabled while saving | covered at Unit, see Criterion coverage | Given saving is slow, When I click "Save note", Then the button is disabled until the note appears |
| 3 | Form accepts a new submission after the save | covered at Unit, see Criterion coverage; the E2E edge case saves the same text twice in sequence and asserts two items | Given a note was just saved, When I save the same text again, Then a second note appears and the button is enabled again |
| 4 | Existing behaviour unchanged | covered at Unit, see Criterion coverage | Given the landing page, When I click "Save note" with an empty field, Then the validation message shows and nothing is saved |

## Manual verification plan
### Criterion 1: one quick double submission stores one note
Prerequisites: the stack is running (backend on its configured port, frontend at `http://localhost:5183`), Chrome with DevTools open on the Network tab, throttling set to "Slow 3G" so the save stays pending long enough to click twice.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the saved notes list.
2. Enter `Double click check 1` in the "New note" field → the text is shown in the field.
3. Double-click "Save note" as fast as possible → the Network tab shows exactly one `POST` to `/api/notes`.
4. Wait for that request to finish → `Double click check 1` appears once in the list and the field is empty.
5. Set throttling back to "No throttling" and reload the page → `Double click check 1` still appears exactly once.

### Criterion 2: button disabled while saving
Prerequisites: as for Criterion 1, throttling on "Slow 3G".
1. Navigate to `http://localhost:5183/` → the "Save note" button is enabled and fully opaque.
2. Enter `Disabled state check` in the "New note" field and click "Save note" once → while the `POST /api/notes` is pending, the button is dimmed and does not respond to clicks (cursor shows not-allowed).
3. Wait for the request to finish → the button returns to full opacity and is clickable.

### Criterion 3: the form accepts a new submission after the save
Prerequisites: as for Criterion 1, throttling off.
1. Navigate to `http://localhost:5183/`, enter `Repeat check` and click "Save note" → `Repeat check` appears once in the list, the field is empty, the button is enabled.
2. Enter `Repeat check` again and click "Save note" → a second `Repeat check` item appears below the first (two items with that text).
3. Stop the backend container, enter `Failure check` and click "Save note" → the message "The note could not be saved. Please try again." appears, the field still holds `Failure check`, and the button is enabled.
4. Start the backend again and click "Save note" → the error message disappears and `Failure check` appears once in the list.

### Criterion 4: existing behaviour unchanged
Prerequisites: as for Criterion 1, throttling off.
1. Navigate to `http://localhost:5183/` and click "Save note" with the field empty → "Enter a note before saving." appears and the Network tab shows no `POST /api/notes`.
2. Enter three spaces and click "Save note" → the same validation message appears and no request is sent.
3. Enter `  Trim check  ` (two spaces either side) and click "Save note" → `Trim check` appears in the list without the surrounding spaces.
4. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
