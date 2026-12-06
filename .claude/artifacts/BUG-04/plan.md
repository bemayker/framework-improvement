# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m carries no description, only this title. The acceptance criteria below are derived from the title and recorded as an assumption under `## Re-Plan Feedback`.)

## Acceptance Criteria
- [ ] Clicking "Save note" twice quickly (the second click before the first save has finished) sends exactly one save request, so exactly one note is stored and shown in the list.
- [ ] While a save is in progress the "Save note" button is disabled, so a second submit cannot be started.
- [ ] Once the save finishes, successfully or with an error, the "Save note" button is enabled again so the user can save another note or retry.

## Re-Plan Feedback
- Comment (tracker): the thread holds only "Pull request: {url}" lines from earlier runs whose code is not on main after the #1296 reset → Addressed by: not acted on, because they carry no feedback on the behaviour; 0 actionable comments (recorded in `decisions.md` by the dispatching session).
- Assumption (no tracker description): the task has a title and no body, so the criteria above are inferred from the title "Saving a note twice quickly stores it twice" → Addressed by: the fix is scoped to the single observable defect (a double submit producing two stored notes) plus the two behaviours the fix itself introduces (the in-flight disabled state and its reset). No server-side idempotency, no request deduplication by text, no "Saving..." label: none is asked for (`user_story_alignment.md`, scope containment).

## Plan Overview
Root cause, read from `frontend/src/components/NoteForm.tsx`: `handleSubmit` awaits `createNote(trimmedText)` with no in-flight guard, and the input is cleared only after the request resolves. A second click (or Enter) before the first `POST /api/notes` returns runs `handleSubmit` again with the same, still-present text, so two POSTs are sent and the backend correctly stores two rows. The defect is in the client's submit wiring, not the backend: each POST is a legitimate create.

Fix (frontend only, one component):
- Add an in-flight guard to `NoteForm`: a `useRef<boolean>` checked and set synchronously at the top of `handleSubmit` (after validation), so two submit events dispatched before React re-renders cannot both pass, plus an `isSaving` state mirrored from it that drives `disabled` on the submit button.
- Reset both in a `finally` block, so the button re-enables after success and after failure.
- The submit button keeps its label "Save note"; while disabled it gets a dimmed style (`opacity: 0.6`, `cursor: "not-allowed"`) so the state is visible.

Reproduction (for build-feature's repro-check before and after): a Vitest component test in `frontend/src/components/NoteForm.test.tsx` that renders `NoteForm` with `createNote` mocked to a promise that stays pending, types "Buy milk", submits twice, and asserts `createNote` was called once. On today's main it fails (called twice); after the fix it passes. Run with `npm --prefix frontend exec --no -- vitest run src/components/NoteForm.test.tsx`.

Considered and rejected: a server-side dedupe (unique constraint on text, or an idempotency key). It would change the notes contract (two genuinely identical notes become impossible, or the API gains a header), it is not asked for, and it would collide with TEST-12's work in `backend/app/routers/notes.py`, `note_service.py` and `note_repository.py` (feature map). `LandingPage.tsx` and `LandingPage.test.tsx` are not touched: `onCreated` is already called once per stored note, and the defect and its guard live wholly inside `NoteForm`.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight guard via `useRef` plus `isSaving` state, `disabled={isSaving}` on `note-submit`, `finally` reset, disabled button style); `frontend/src/components/NoteForm.test.tsx` (reproduction and regression tests).
- Routes: none.
- State management: local component state only. `isSavingRef` (`useRef(false)`) is the guard read synchronously in the handler; `isSaving` (`useState(false)`) renders the disabled state. Both are set true after validation passes, before `createNote` is called, and false in `finally`. Validation of an empty or whitespace-only note is unchanged and still sends no request.
- Design reference notes: AI freestyle (Design Reference mode NONE). The disabled "Save note" button keeps the existing button style and adds `opacity: 0.6` and `cursor: not-allowed`.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; the fix alters how often the client calls it, not the contract.
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight submit guard: chose React's own `useRef` and `useState` (installed dependency `react`) plus the native `disabled` attribute on the `<button type="submit">` over a debounce/throttle utility or a new dependency (for example lodash.debounce), because a time window can still let a slow request's second click through, while a guard tied to the request's own lifetime cannot, and the native `disabled` attribute already blocks clicks and Enter-key submits through the button.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (UAT Generation ENABLED)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (`useRef` plus `isSaving` state), `disabled` on the submit button with a dimmed style, `finally` reset after success or failure
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test for the double submit plus disabled-state and re-enable tests

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component tests (Vitest plus Testing Library, `createNote` mocked as the existing tests already do) covering the double submit, the disabled state while in flight, and the re-enable after success and after failure. The six existing `NoteForm` tests stay and must keep passing (validation, trimming, error message).
  - Directory: `frontend/src/components/` (co-located, the frontend's existing convention; CLAUDE.md's unit directory is the backend's)
  - Naming: `{Component}.test.tsx`, the existing `NoteForm.test.tsx`
- Integration tests: none warranted; no repository, model, migration or endpoint changes (`testing_standards.md` Section 6).
- E2E tests: none warranted; no criterion's covering tier is E2E (see Criterion coverage). A browser double-click against a local backend that answers in milliseconds cannot reliably land the second click inside the first request, so it would be a flaky proof of what the component test proves deterministically.
  - Directory: `e2e/tests/` (no new spec)
  - File: none
- UAT scenarios: one per criterion plus one edge case (Enter key pressed twice).
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | Clicking "Save note" twice quickly sends exactly one save request, so exactly one note is stored and shown | Unit | `sends one save request when the note is submitted twice before the first save finishes`, `reports one stored note when the note is submitted twice before the first save finishes` | the double submit must land while the request is in flight, which only a held-pending mocked `createNote` makes deterministic; one request is one stored row by the unchanged POST contract |
| 2 | While a save is in progress the "Save note" button is disabled | Unit | `disables the Save note button while a save is in progress` | it is a rendered attribute of one component during a pending promise, readable without navigation |
| 3 | Once the save finishes, successfully or with an error, the button is enabled again | Unit | `re-enables the Save note button after a save succeeds`, `re-enables the Save note button after a save fails so the user can retry` | it is the component's state transition on promise settle, controllable only by resolving or rejecting the mock |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Double click stores one note | covered at Unit, see Criterion coverage | Given the landing page with a slow network, When I type "Buy milk" and click "Save note" twice quickly, Then one "Buy milk" appears in the list and stays one after reload |
| 2 | Button disabled while saving | covered at Unit, see Criterion coverage | Given a save in progress, Then the "Save note" button is disabled |
| 3 | Button re-enabled after save | covered at Unit, see Criterion coverage | Given a save that finished or failed, Then the "Save note" button is enabled |

## Manual verification plan
### Criterion 1: Clicking "Save note" twice quickly sends exactly one save request, so exactly one note is stored and shown
Prerequisites: the stack is running (frontend on http://localhost:5183, backend and database up); Chrome DevTools open on the Network tab.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field and the "Save note" button.
2. In DevTools → Network, set throttling to "Slow 3G" and type `notes` in the filter box → requests are slowed so a save takes a few seconds.
3. Type `BUG-04 double click` in the "New note" field → the text is shown in the field.
4. Double-click "Save note" quickly → the Network tab lists exactly one `POST` to `/api/notes`.
5. Wait for that request to finish → exactly one list item reads `BUG-04 double click`, and the field is empty.
6. Set throttling back to "No throttling" and reload the page → after the list loads, `BUG-04 double click` still appears exactly once.
7. Run `npm --prefix frontend exec --no -- vitest run src/components/NoteForm.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 2: While a save is in progress the "Save note" button is disabled
Prerequisites: as Criterion 1, with DevTools throttling on "Slow 3G".
1. Navigate to `http://localhost:5183/` → the "Save note" button is enabled.
2. Type `BUG-04 disabled check` in the "New note" field and click "Save note" once → while the `POST /api/notes` is pending, the button is dimmed, the cursor over it shows not-allowed, and clicking it again adds no new `POST` in the Network tab.
3. Click into the "New note" field and press Enter while the request is still pending → no new `POST` appears in the Network tab.

### Criterion 3: Once the save finishes, successfully or with an error, the button is enabled again
Prerequisites: as Criterion 1; ability to stop the backend container or process.
1. With throttling back on "No throttling", type `BUG-04 first` and click "Save note" → `BUG-04 first` appears in the list and the button returns to its normal, undimmed style.
2. Type `BUG-04 second` and click "Save note" → `BUG-04 second` appears below it: a second save works after the first finished.
3. Stop the backend, type `BUG-04 failing` and click "Save note" → the message "The note could not be saved. Please try again." appears, the field still reads `BUG-04 failing`, and the button is enabled again.
4. Start the backend again and click "Save note" → `BUG-04 failing` appears in the list once and the error message disappears.
