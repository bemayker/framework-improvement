# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m carries only this title: its description and checklists are empty, and no `docs/issues/` file exists for BUG-04. The acceptance criteria below are derived from the title and recorded as an assumption under Re-Plan Feedback.)

## Acceptance Criteria
- [ ] Submitting the note form a second time while the first save of that note is still in flight (a double click on "Save note", or a click followed by Enter) sends exactly one create request, so the note is stored once and appears once in the list.
- [ ] Once the in-flight save has finished, whether it succeeded or failed, the form accepts the next submission normally: a new note can be saved after a success, and the same text can be retried after a failure.

## Re-Plan Feedback
- Comment (tracker): 69 comments read by the dispatching session, 0 actionable (all are framework run notes) → Addressed by: nothing to act on; recorded so the read is visible.
- Assumption (no tracker description): the item has a title only → Addressed by: the two criteria above, read from the title. Criterion 2 is the regression guard any in-flight lock needs (a lock that never releases would turn this bug into a worse one); it adds no behaviour beyond what the app already has.
- Assumption (scope, client-side fix): the duplicate comes from the form issuing two POST /api/notes requests, since `NoteForm.handleSubmit` has no in-flight guard. The fix is in the form only. No backend idempotency key or duplicate-text rule is added: two identical notes typed and saved on purpose, one after the other, stay allowed, and server-side dedupe was not asked for (`user_story_alignment.md`, scope containment). This also keeps the item disjoint from TEST-12's notes router, service and repository.

## Plan Overview
A frontend-only defect fix in `frontend/src/components/NoteForm.tsx`. The submit handler awaits `createNote` without a guard, so a second submit event that arrives before the first request resolves passes validation again and fires a second POST. The fix adds a synchronous in-flight guard (a `useRef` flag, checked and set before the `await`, released in `finally`) and sets the native `disabled` attribute on the "Save note" button while a save is in flight. The ref is the guard itself, because it is read synchronously and covers every submit path, including a programmatic `submit` event. The `disabled` attribute is the native platform signal, and it also suppresses implicit (Enter-key) submission per the HTML spec. No backend, API contract, or LandingPage change.

### Reproduction (for /fix Section R1 classification)
Classification: local-automated, through the component's entry point.
1. Render `NoteForm` in Vitest with `createNote` mocked to return a promise the test controls (deferred, so it is still pending).
2. Type `Buy milk` into `note-input`, then click `note-submit` twice in a row before resolving the promise.
3. Observed on main at 92e2b3f0: `createNote` is called twice with `"Buy milk"`. Each click runs `handleSubmit` up to its `await`, and nothing stops the second one.
4. Expected after the fix: `createNote` is called exactly once. Once the promise resolves, `onCreated` is called exactly once.
The same steps by hand: on `http://localhost:5183/`, type `Buy milk` and double-click "Save note" quickly (most visible with the network throttled to "Slow 3G" in DevTools). The list shows "Buy milk" twice, and a reload still shows two rows.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx`. Add `const isSavingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`, after `event.preventDefault()`, return early when `isSavingRef.current` is true. After the empty-text validation passes, set `isSavingRef.current = true` and `setIsSaving(true)` before calling `createNote`. Release both in a `finally` block, so success and failure both unlock the form. Pass `disabled={isSaving}` to the `note-submit` button. Keep the existing validation, trim, error and clear-on-success behaviour unchanged. Empty-text validation stays ahead of the guard, so an empty submit never locks the form.
- Routes: none.
- State management: local component state as today. A ref holds the synchronous guard, and state drives the re-render of the button's `disabled` attribute.
- Design reference notes: AI freestyle. No style change: the button keeps `buttonStyle`, and only the native `disabled` attribute is added. No new disabled-state colours are introduced (scope containment).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Unchanged. The form still calls the existing `createNote(text)` client in `frontend/src/api/notes.ts`, which issues `POST /api/notes` with request `{"text": "Buy milk"}` and response `{"id": 7, "text": "Buy milk"}`. The fix changes only how many times that call is made per user intent: once.

## Technology Selection
- In-flight submit guard: chose React's built-in `useRef` plus `useState` (already installed) over a debounce or throttle utility or a new dependency (for example lodash.debounce), because a time window would be a guess at latency, while a flag released when the request settles is exact.
- Disabled submit button while saving: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS click counter or a custom overlay. It is a platform feature that also blocks implicit Enter-key submission.
- No net-new component, module or dependency is introduced. Both choices live inside the existing NoteForm component.

## File Manifest
### New files
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation is ENABLED)
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: synchronous in-flight guard (useRef), released in finally; `disabled` on the submit button while saving
- [A] frontend/src/components/NoteForm.test.tsx: reproduction tests for the double submit, and tests that the form unlocks after success and after failure

No dependency is added or changed, so no lockfile changes. README.md and docs/DEVELOPMENT.md need no edit: the fix changes no project structure, run configuration, dependency or test infrastructure. `frontend/src/components/LandingPage.tsx` is not touched: its `onCreated` append is correct once the form calls it once.

## Testing Strategy
- Unit tests: NoteForm component behaviour in Vitest with React Testing Library, with `createNote` mocked as the existing file already does. Use a deferred promise, so the save is held in flight while the test clicks twice, then resolve or reject it. This is the local-automated reproduction: the double-submit test fails on main and passes after the fix.
  - Directory: beside the component, `frontend/src/components/` (project-standards.md Layout: frontend tests sit beside the file they cover; CLAUDE.md's unit directory is the backend's)
  - Naming: `{Component}.test.tsx`, extending the existing `NoteForm.test.tsx`
- Integration tests: none warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6), and the backend's POST /api/notes already stores each request it receives, which is correct.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: none for this item. Both criteria are covered at unit tier (see the table). A real-browser double click races the network, so it would be timing-dependent where the deferred-promise unit test is deterministic. The existing `e2e/tests/TEST-03_simple_note_form.spec.ts` keeps covering the single-save path.
  - Directory: e2e/tests/
  - File: none added (would be `BUG-04_double_submit_note.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (clicking "Save note" on an empty field still shows the validation message and does not lock the form).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends exactly one create request; the note is stored and shown once | Unit | `sends one create request when Save note is clicked twice before the first save finishes`, `ignores a second form submit while the first save is in flight`, `disables Save note while a save is in flight` | Verifying it needs no navigation, only the form's submit handling. A component test with a deferred `createNote` holds the request in flight deterministically, where a browser double click races the network. |
| 2 | After the in-flight save finishes (success or failure) the form accepts the next submission normally | Unit | `accepts a new note once the previous save has finished`, `allows a retry after a failed save` | Verifying it needs no navigation. It is the guard's release in `finally`, observable as a second `createNote` call after the first promise settles. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Double submit sends one create request; note stored and shown once | covered at Unit, see Criterion coverage | Given the notes page with "Buy milk" typed, When I double-click "Save note" quickly, Then "Buy milk" appears once in the list and once after a reload |
| 2 | After the save finishes, the next submission is accepted | covered at Unit, see Criterion coverage | Given "Buy milk" was just saved, When I type "Walk dog" and click "Save note", Then "Walk dog" appears in the list below "Buy milk" |

## Manual verification plan
### Criterion 1: A second submit while the first save is in flight sends exactly one create request; the note is stored and shown once
Prerequisites: the stack is running (frontend on http://localhost:5183, backend and database up), and the browser's DevTools Network tab is open with throttling set to "Slow 3G", so the save stays in flight long enough to click twice.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field and the "Save note" button.
2. Type `Buy milk` in the "New note" field → the field shows "Buy milk".
3. Double-click "Save note" quickly → the button turns disabled while the save is pending, and the Network tab shows exactly one `POST /api/notes` request.
4. Wait for the request to finish → "Buy milk" appears once in the note list, the field is cleared, and "Save note" is enabled again.
5. Reload the page → "Buy milk" is listed once (not twice).
6. Type `Call mum`, click into the field, then click "Save note" and immediately press Enter → one `POST /api/notes` in the Network tab, and "Call mum" appears once.
7. Run `npm --prefix frontend test` → the run passes: its summary line reports no failed or errored test, the command exits 0, and `frontend/src/components/NoteForm.test.tsx` is among the files run.

### Criterion 2: After the in-flight save finishes (success or failure), the form accepts the next submission normally
Prerequisites: as for Criterion 1, with throttling set back to "No throttling".
1. On `http://localhost:5183/`, type `Walk dog` and click "Save note" once → "Walk dog" appears in the list, the field clears, and "Save note" is enabled.
2. Type `Feed cat` and click "Save note" → "Feed cat" appears below "Walk dog". The form was not left locked.
3. Stop the backend container (or set the Network tab to "Offline"), type `Pay rent`, and click "Save note" → the red message "The note could not be saved. Please try again." appears, the field still holds "Pay rent", and "Save note" is enabled again.
4. Restore the backend (or set the Network tab back to "No throttling") and click "Save note" again → "Pay rent" appears once in the list and the error message disappears.
5. With the field empty, click "Save note" → "Enter a note before saving." appears, and "Save note" stays enabled (an empty submit never locks the form).
