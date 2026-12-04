# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The tracker description is empty. The acceptance criteria below are derived from the title and recorded as assumptions under Re-Plan Feedback.)

## Acceptance Criteria
- [ ] 1. While a note save is in progress, submitting the note form again (a second click on "Save note" or pressing Enter in the field) sends no second create request: one quick double submit stores exactly one note, and it appears once in the list.
- [ ] 2. Once the in-progress save has finished, successfully or with an error, the form accepts the next submission again (a new note can be saved after a success, and the same text can be retried after a failure).

## Re-Plan Feedback
- Comment (tracker): 62 comments read by the dispatching session, all mayker-dev bot PR-link notes from earlier runs → Addressed by: nothing to act on; no comment changes or adds to the scope.
- Assumption (empty description): the defect is the client-side double submit in `frontend/src/components/NoteForm.tsx`, whose `handleSubmit` has no in-flight guard, so two submits before the first `createNote` resolves each send a `POST /api/notes`. → Addressed by: an in-flight guard in NoteForm (criterion 1) that is released when the save settles (criterion 2).
- Assumption (scope): no server-side deduplication. Two deliberate saves of the same text, the second after the first has finished, still store two notes; the title says "quickly", and identical notes are legitimate in a task-notes app. → Not acted on because it would change the notes API contract and collide with TEST-12's notes router, service and repository work.
- Assumption (scope): the disabled "Save note" button while saving is the visible half of the guard, not a new feature; no spinner, no "Saving..." label change, no toast. → Addressed by: criterion 1's mechanism only.

## Plan Overview
Frontend-only fix in one component. `NoteForm` gains a synchronous in-flight guard (a `useRef<boolean>`, checked and set at the top of `handleSubmit` after the empty-note check) plus an `isSaving` state that disables the submit button while the request is pending. The guard and the state are cleared in a `finally` block, so both success and failure release the form. The ref, not the state alone, is what blocks the second submit: two submit events dispatched before React re-renders both read the stale `isSaving` value, while a ref is updated immediately. No backend, API client or LandingPage change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight ref guard in `handleSubmit`, `isSaving` state, `disabled={isSaving}` and a disabled style on the `note-submit` button); `frontend/src/components/NoteForm.test.tsx` (new component tests for both criteria).
- Routes: none.
- State management: local component state only. `const savingRef = useRef(false)` as the authoritative guard; `const [isSaving, setIsSaving] = useState(false)` for rendering. Order in `handleSubmit`: `preventDefault`, return early if `savingRef.current`, trim and validate (unchanged), then set `savingRef.current = true` and `setIsSaving(true)`, `try { await createNote(...) ... } catch { ... } finally { savingRef.current = false; setIsSaving(false); }`. The empty-note path never sets the guard.
- Design reference notes: AI freestyle. Disabled "Save note" button: same `buttonStyle`, plus `cursor: not-allowed` and `opacity: 0.6` while `isSaving`; enabled state unchanged (`#1a1a1a` background, `#ffffff` text, `cursor: pointer`).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged. The fix consumes the existing internal endpoint exactly as TEST-03 defined it, and only changes how often the form calls it.
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight guard: chose React's built-in `useRef` and `useState` (an installed dependency, React 18) plus the native `disabled` attribute on the `<button>` over a debounce/throttle helper or a new form library, because a ref checked synchronously in the submit handler covers both a double click and an Enter-key resubmit in a few lines and adds no dependency.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios for both criteria plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight ref guard, `isSaving` state released in `finally`, disabled submit button with disabled style
- [A] frontend/src/components/NoteForm.test.tsx: component tests for criteria 1 and 2 (deferred `createNote` promise, double submit, release after success and after failure)

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

Concurrency statement for the scheduler: this manifest does NOT touch `frontend/src/components/LandingPage.tsx`, `frontend/src/components/LandingPage.test.tsx` or `frontend/src/api/notes.ts`, nor `AppFooter.tsx` or any backend file. It is disjoint from TEST-08's files.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest + Testing Library, the existing `NoteForm.test.tsx` setup). The mock returns a deferred promise the test resolves or rejects by hand, so the "save still in flight" window is deterministic.
  - Directory: `frontend/src/components/` (co-located, matching the existing frontend test layout; CLAUDE.md's unit directory and naming are the backend's)
  - Naming: `{Component}.test.tsx`, the existing file
- Integration tests: not warranted. No repository, model, migration or router changes (testing_standards.md Section 6, questions two and three answer no).
- E2E tests: not warranted for this item. Both criteria are a component-state race that a component test reproduces deterministically; the existing TEST-03 specs (`e2e/tests/TEST-03_simple_note_form.spec.ts`) keep covering the single-submit flow through the browser and must stay green.
  - Directory: `e2e/tests/`
  - File: none new
- UAT scenarios: one scenario per criterion plus one edge case (Enter-key resubmit), in `e2e/uat/scenarios/BUG-04_double_submit_note.feature`.
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while a save is in progress sends no second create request; one note is stored and listed once | Unit | `sends one save request when the form is submitted twice before the first save finishes`, `ignores an Enter-key resubmit while a save is in progress`, `disables the save button while a save is in progress` | verifying it needs no navigation: the defect is NoteForm's missing in-flight guard, and a component test with a held `createNote` promise reproduces the race deterministically, where a browser test would depend on network timing |
| 2 | After the save finishes, successfully or with an error, the form accepts the next submission | Unit | `accepts a new note once the previous save has finished`, `allows a retry after a failed save` | verifying it needs no navigation: it is the release of the same component guard on resolve and on reject, observable through the mocked `createNote` call count |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | A second submit while a save is in progress stores no second note | covered at Unit, see Criterion coverage | Given the landing page with a slow save, When the user clicks "Save note" twice quickly with "Buy milk", Then exactly one "Buy milk" note appears in the list and survives a reload once |
| 2 | After the save finishes the form accepts the next submission | covered at Unit, see Criterion coverage | Given a note was just saved, When the user types "Walk dog" and clicks "Save note", Then "Walk dog" is added to the list |

## Manual verification plan
### Criterion 1: a second submit while a save is in progress stores no second note
Prerequisites: the stack is running (`docker compose up`), the frontend is open at `http://localhost:5183/`, and the browser DevTools Network tab is open with throttling set to "Slow 3G" so the save stays in flight long enough to click twice.
1. Open `http://localhost:5183/` → the "Task Notes" landing page shows the "New note" field and the "Save note" button.
2. Type `Buy milk BUG-04` in the "New note" field → the text is shown in the field.
3. Click "Save note" twice in quick succession → after the first click the button turns faded and unclickable (disabled) until the save finishes.
4. Wait for the request to finish → the Network tab shows exactly one `POST /api/notes` request, the field is cleared, and `Buy milk BUG-04` appears once in the list.
5. Type `Read book BUG-04` in the field, then press Enter twice quickly → one `POST /api/notes` in the Network tab, and `Read book BUG-04` appears once.
6. Set throttling back to "No throttling" and reload the page → `Buy milk BUG-04` and `Read book BUG-04` each appear exactly once in the list.

### Criterion 2: after the save finishes the form accepts the next submission
Prerequisites: as for criterion 1, throttling set to "No throttling".
1. Type `Walk dog BUG-04` in the "New note" field and click "Save note" once → the note appears in the list and the button is enabled again.
2. Type `Call mum BUG-04` and click "Save note" → `Call mum BUG-04` is added below `Walk dog BUG-04`; the second save was not blocked.
3. Stop the backend container (`docker compose stop backend`), type `Retry me BUG-04` and click "Save note" → the error "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again.
4. Start the backend again (`docker compose start backend`), then click "Save note" → the error disappears, the field clears, and `Retry me BUG-04` appears once in the list.
5. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: its summary line reports no failed test and the command exits 0.
