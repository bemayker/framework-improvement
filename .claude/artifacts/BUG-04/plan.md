# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m carries no description and no comments: the title is the whole tracker text. The acceptance criteria below are derived from the title and from the current code on main at 1db1b76f, and are recorded as an assumption under Re-Plan Feedback.)

## Acceptance Criteria
- [ ] Clicking "Save note" twice in quick succession (a double-click, or a second click while the first save is still in flight) on a non-empty note stores exactly one note, and the note list shows it once.
- [ ] While a save is in flight the "Save note" button is disabled, and a further submit of the form (button click or Enter in the field) sends no second save request.
- [ ] Once the save finishes the form is usable again: after a success the field is cleared and the button is enabled for the next note; after a failure the error message is shown, the typed text is kept, and the button is enabled so the user can retry.

## Re-Plan Feedback
- Comment (tracker): none. The tracker task has an empty description and zero comments (decisions.md: "Tracker comments: 0 read.") → Addressed by: assumption recorded here. The three criteria above are derived from the title. Assumption: the defect is the client submitting twice, because `frontend/src/components/NoteForm.tsx` `handleSubmit` on main has no in-flight guard and the submit button is never disabled, so each click awaits its own `createNote`. The fix is client-side only. A server-side idempotency key or dedupe on identical text is not planned: the title asks only that a quick double save store one note, two deliberate saves of the same text minutes apart must still store two notes, and a server dedupe would also collide with the notes router, service and repository that TEST-12 and its successors edit.
- Dispatch note: a previous run's fix (#1355) was reset off main by #1359 → Addressed by: this plan is written against main as it stands at 1db1b76f, where `NoteForm.tsx` and `NoteForm.test.tsx` are back to their TEST-03 state and no BUG-04 spec, scenario or script exists; every manifest entry below is therefore genuinely outstanding work, not a repeat of merged work.

## Plan Overview
A frontend-only defect fix in the note form. `NoteForm` gains an in-flight flag: a `useRef<boolean>` guard checked and set synchronously at the start of `handleSubmit` (so two submit events dispatched before React re-renders still send one request), mirrored into a `useState<boolean>` `isSaving` that drives the button's native `disabled` attribute. The flag is cleared in a `finally` block, so success and failure both re-enable the form. No backend, API client (`frontend/src/api/notes.ts`) or `LandingPage` change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` only.
  - Import `useRef` alongside `useState`. Add `const isSavingRef = useRef(false);` and `const [isSaving, setIsSaving] = useState(false);`.
  - In `handleSubmit`, after `event.preventDefault()`: return immediately when `isSavingRef.current` is true (no validation message, no request).
  - The empty and whitespace-only validation stays exactly as it is and runs before the guard is set, so a rejected empty note never disables the button.
  - Before `await createNote(trimmedText)`: set `isSavingRef.current = true` and `setIsSaving(true)`. Add `finally { isSavingRef.current = false; setIsSaving(false); }` to the existing try/catch. Success and failure branches are otherwise unchanged.
  - Button: add `disabled={isSaving}` and `aria-busy={isSaving}`; keep `data-testid="note-submit"` and the "Save note" label unchanged (no label swap, no spinner: not asked for).
  - The input stays enabled while saving (not asked to change).
  - A `//` comment explains why the ref exists alongside the state (two submit events can land before the re-render that applies `disabled`), per the project's documentation convention (`.claude/project-standards.md`).
- Routes: none.
- State management: local component state plus one ref in `NoteForm`; `LandingPage`'s `onCreated` wiring is unchanged.
- Design reference notes: AI freestyle. Disabled "Save note" button: the existing `buttonStyle` merged with `opacity: 0.6` and `cursor: "not-allowed"` while `isSaving`; every other value unchanged.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; recorded for the tests. The form still calls the existing endpoint through `createNote` in `frontend/src/api/notes.ts`, and now at most once per in-flight save.
- Method: POST
- URL: /api/notes
- Request: JSON body with one string field `text` (trimmed, 1 to 500 characters), e.g. `{"text": "Buy milk"}`
- Response: 201 with the stored note, e.g. `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight guard: chose the native `disabled` attribute on the submit `<button>` (rung 2, native platform feature: a disabled submit button also blocks implicit submission by Enter) plus a React `useRef` boolean (rung 3, React is already installed) over a debounce or throttle helper or a new dependency (lodash.debounce, a form library), because a debounce guesses a time window while the flag is tied to the real request lifetime, and no new dependency is needed.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright regression spec, a double-click on Save note stores one note and sends one POST
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight ref and state guard, `disabled` and `aria-busy` on the submit button, `finally` re-enable, disabled style
- [A] frontend/src/components/NoteForm.test.tsx: Vitest cases for the single request on a double submit, the disabled button while saving, and re-enable after success and after failure

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest + Testing Library, as the existing `NoteForm.test.tsx` does), using a deferred promise so the save stays in flight while the test clicks or submits again.
  - Directory: `frontend/src/components/` (sibling `.test.tsx`, per the project's layout)
  - Naming: `NoteForm.test.tsx`
- Integration tests: none added. Integration Tests is ENABLED, but no repository, model, migration or router changes (`testing_standards.md` Section 6), and the existing `backend/tests/integration/test_notes_integration.py` already covers one POST storing one note.
- E2E tests: one spec reproducing the reported defect in a real browser: open `/`, wait for the mount `GET /api/notes`, fill a unique note, double-click `note-submit` (`dblclick()`), wait for the 201 response, then assert exactly one `POST /api/notes` was issued and exactly one list item carries that text. Uses `data-testid` locators and the exact path-and-method request matcher from `e2e/tests/TEST-03_simple_note_form.spec.ts` (copied into this spec, not imported, as `e2e/helpers/` holds no shared helper yet). No hardcoded waits.
  - Directory: `e2e/tests/`
  - File: `BUG-04_double_submit_note.spec.ts`
- UAT scenarios: one scenario per criterion plus the edge case "a whitespace-only note does not disable the button".
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A quick double click on Save note stores exactly one note, shown once | E2E | `saves a note only once when Save note is double-clicked` | — |
| 2 | Button disabled while saving; a further submit sends no second request | Unit | `disables the save button while a save is in flight`, `sends one save request when the form is submitted twice while saving` | verifying it needs no navigation: it is the component's disabled state and request count, observable with a mocked client held in flight |
| 3 | After success the field clears and the button re-enables; after failure the error shows, text is kept and the button re-enables | Unit | `re-enables the save button after the save succeeds`, `re-enables the save button after the save fails so the user can retry` | verifying it needs no navigation: it is component state after a resolved or rejected mocked save |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Quick double click stores one note | Fill a unique note on `/`, `dblclick()` `note-submit`, await the 201, assert one recorded POST and one `note-list` item with that text | Given the landing page is open, When I type a note and double-click Save note, Then the note appears once in the list |
| 2 | Disabled while saving, no second request | covered at Unit, see Criterion coverage | Given a save is in progress, When I look at Save note, Then it is disabled and pressing Enter sends nothing |
| 3 | Usable again after success or failure | covered at Unit, see Criterion coverage | Given a save has finished, When it succeeded or failed, Then Save note is enabled again (and on failure my text is kept) |

## Manual verification plan
### Criterion 1: A quick double click on Save note stores exactly one note, shown once
Prerequisites: the stack is running (`docker compose up`), the frontend is at http://localhost:5183 and the backend answers on its configured API base URL; browser DevTools open on the Network tab, filtered to `notes`.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the current list of notes.
2. Type `Double click check 1` in the "New note" field → the text appears in the field.
3. Double-click "Save note" as fast as you can → the field clears and `Double click check 1` appears exactly once at the bottom of the list.
4. Look at the Network tab → exactly one `POST /api/notes` request, with status 201.
5. Reload the page → `Double click check 1` is still listed exactly once.

### Criterion 2: Button disabled while saving; a further submit sends no second request
Prerequisites: as for Criterion 1, plus DevTools → Network → throttling set to "Slow 3G" so a save stays in flight for a few seconds.
1. On `http://localhost:5183/`, type `Slow save check` in the "New note" field → the text appears in the field.
2. Click "Save note" once → the button turns faded (disabled, cursor shows not-allowed) while the request is pending.
3. While it is still faded, click "Save note" again, then click into the field and press Enter → nothing else happens; the Network tab still shows a single pending `POST /api/notes`.
4. Wait for the request to finish → `Slow save check` appears once in the list, and the Network tab shows exactly one `POST /api/notes`.
5. Set throttling back to "No throttling".

### Criterion 3: Usable again after success or failure
Prerequisites: as for Criterion 1.
1. On `http://localhost:5183/`, type `After success` and click "Save note" once → the note appears in the list, the field is empty and "Save note" is no longer faded.
2. Type `Second note` and click "Save note" → it saves normally, showing that the button really was re-enabled.
3. In DevTools → Network, right-click a `notes` request and choose "Block request URL" (or stop the backend container with `docker compose stop backend`), then type `After failure` and click "Save note" → the red message "The note could not be saved. Please try again." appears, the field still holds `After failure`, and "Save note" is not faded.
4. Unblock the URL (or `docker compose start backend` and wait for it to answer), then click "Save note" again → `After failure` appears once in the list and the error message disappears.
5. Run the frontend tests: `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.
