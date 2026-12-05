# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> Saving a note twice quickly stores it twice
>
> (ClickUp task 123k99cx47m. The description is empty; the title is the only human-authored text on the item. The acceptance criteria below are derived from the title alone, as recorded under Re-Plan Feedback.)

## Acceptance Criteria
- [ ] Submitting the note form twice in quick succession (two clicks on "Save note", or a click and an Enter press, before the first save has completed) stores exactly one note, and the note list shows it once.
- [ ] Once a save has completed, whether it succeeded or failed, the form accepts the next submit again, so the guard never blocks a later, intentional save.

## Re-Plan Feedback
- Comment (tracker): 66 comments on the ticket, every one a `mayker-dev:` framework note from earlier runs, and 0 human comments (as reported by the dispatching session, which read the tracker) → Addressed by: none carries a requirement, so none changes the plan; no acceptance criterion has ever been given by a human.
- Comment (tracker): earlier framework notes asked whether "server-side idempotency" was meant, and nobody answered → Addressed by: assumption, not acted on as server-side work. The title describes a user action ("saving a note twice quickly"), and the defect it names is the form sending two create requests for one intended save. The fix is a client-side in-flight guard in the note form; server-side de-duplication is out of scope (see Scope changes). Reason: no human asked for an API behaviour change, server-side de-duplication of identical text would also merge two notes a user deliberately saves with the same text (a behaviour nobody specified), and an idempotency key would add a request header and storage to the notes API with no criterion asking for it (`user_story_alignment.md` Section 3).
- Comment (dispatch): criteria derived from the title alone, kept as narrow as the title allows → Addressed by: criterion 1 is the title restated as an observable outcome. Criterion 2 is an assumption: it exists only so the guard cannot regress TEST-03's behaviour (a failed save keeps the text so the user can retry), and it asks for nothing new.

## Plan Overview
A frontend-only defect fix in `frontend/src/components/NoteForm.tsx`. Today `handleSubmit` awaits `createNote` with nothing marking a save as in flight, so a second click or Enter press before the response arrives sends a second `POST /api/notes` and the backend stores two notes.

The fix adds an in-flight guard to the form: while a save is in flight, the submit button carries the native `disabled` attribute and `handleSubmit` returns early without calling `createNote`. The guard is released in a `finally` block after the save settles, success or failure.

`LandingPage.tsx`, the API client `frontend/src/api/notes.ts` and the backend are not modified. That is deliberate and it clears the `feature_map.md` shared-risk flag with TEST-10 on `frontend/src/components/LandingPage.tsx`: the note form owns its own submit, so the wiring in `LandingPage.tsx` (`onCreated` appending to the list) needs no change.

Reproduction (fix skill Section R1):
- Repro: local-automated: npm --prefix frontend test -- src/components/NoteForm.test.tsx (source: item)

The source is the item's title, which describes the steps (submit the note form twice quickly); there is no description. The command runs the new component test `stores one note when the form is submitted twice before the save completes`, written first and run before any source change: on the current code it fails (createNote is called twice, vitest exit 1), on the fix it passes. The command's paths are relative to the checkout root, so in a worktree it is run with `--project .claude/worktrees/BUG-04` and the same command, never a prefixed path.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (modify). Add `const [isSaving, setIsSaving] = useState(false)` and `const isSavingRef = useRef(false)`. In `handleSubmit`, after `event.preventDefault()`, return immediately when `isSavingRef.current` is true. After the empty-text check passes, set `isSavingRef.current = true` and `setIsSaving(true)` before calling `createNote`; in a `finally` block set both back to false. The `<button data-testid="note-submit">` gets `disabled={isSaving}`. The existing empty-note validation, trimming, success and failure handling are unchanged, and an empty or whitespace-only submit never engages the guard. One short comment says why both exist: the ref closes the window between two submit events dispatched before React re-renders, and the disabled attribute is the visible, native signal that also stops implicit (Enter) submission.
- Routes: none.
- State management: local component state plus one ref, inside `NoteForm`. No change to `LandingPage` state.
- Design reference notes: AI freestyle. No styling change is planned: the disabled button keeps the existing `buttonStyle` (no new disabled colour, cursor or label text), because no criterion asks for one and Design Reference mode is NONE.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; recorded so the builder does not alter it.
- Method: POST
- URL: /api/notes
- Request: JSON body with one field, `text` (string, trimmed, 1 to 500 characters)
- Response: 201 with the stored note, e.g. `{"id": 12, "text": "Buy milk"}`

## Technology Selection
- In-flight submit guard in NoteForm: chose React's own `useState` plus `useRef` (already installed, `react` ^18.3.1) and the native `disabled` attribute on the existing `<button type="submit">` over a debounce or throttle utility (`lodash.debounce` or a hand-written timer), because a time window either still lets a slow save through twice or blocks a fast intentional resubmit, while an in-flight flag matches the defect exactly; and over server-side de-duplication, which is a scope change recorded below.
- No net-new module, component or dependency is introduced: the change edits one existing component and its existing test file, and adds the E2E spec and UAT artifacts the build always produces.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright spec, a double click on Save note (and a click then Enter) stores one note and the list shows it once; the first POST is held with `page.route` until the second action has been dispatched, so the race is deterministic rather than dependent on local latency
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per acceptance criterion plus one edge case (a failed save followed by a retry)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref plus `isSaving` state), `disabled={isSaving}` on the submit button, guard released in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: the reproduction test and the criterion 2 tests listed under Testing Strategy; the existing six tests stay as they are

No dependency changes, so no lockfile is touched. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.
`frontend/src/components/LandingPage.tsx`, `frontend/src/components/LandingPage.test.tsx`, `frontend/src/api/notes.ts` and every backend file are explicitly not modified.

## Testing Strategy
- Unit tests: component tests for `NoteForm` in Vitest with `createNote` mocked (the file's existing pattern). New tests:
  - `stores one note when the form is submitted twice before the save completes`: `createNote` returns a promise the test resolves later; type a note, click Save note twice; assert `createNote` was called once, then resolve and assert `onCreated` was called once. This is the reproduction test, written and run before the source change.
  - `sends one save request when Enter is pressed while a save is in flight`: same pending promise; click Save note, then `fireEvent.submit` the form; assert one call.
  - `disables the save button while a save is in flight`: assert `note-submit` is disabled while pending and enabled after it settles.
  - `accepts a new submit once the previous save has completed`: two sequential saves each awaited; assert two calls with each text.
  - `accepts a new submit after a failed save`: first call rejects, the error shows and the text stays; a second submit calls `createNote` again and succeeds.
  - Directory: frontend/src/components/ (tests beside each component, per `.claude/project-standards.md` Layout; CLAUDE.md's unit directory is the backend's)
  - Naming: NoteForm.test.tsx (existing file)
- Integration tests: none warranted. Integration Tests is ENABLED, but the fix changes no repository, model, migration or router (`testing_standards.md` Section 6), so there is nothing new at that tier.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: criterion 1, because verifying it needs interaction through the UI (two submits in the browser) and its outcome is what the backend stored, which a mocked component test cannot show. Tests: `stores one note when Save note is clicked twice quickly` and `stores one note when Save note is clicked and Enter is pressed before the save completes`, each counting the `POST /api/notes` requests (exactly one) and the list items carrying the unique note text (exactly one), using the request matcher pattern of `e2e/tests/TEST-03_simple_note_form.spec.ts` (exact path and method). Unique note text per test, so specs stay parallel-safe.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one scenario per criterion plus the edge case of a failed save then a retry.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A quick double submit of the note form stores exactly one note, shown once in the list | E2E | `stores one note when Save note is clicked twice quickly`, `stores one note when Save note is clicked and Enter is pressed before the save completes` | — |
| 2 | After a save completes, succeeded or failed, the form accepts the next submit again | Unit | `accepts a new submit once the previous save has completed`, `accepts a new submit after a failed save` | verifying it needs no navigation and no browser: it is the guard's release in the form's own submit handler, fully observable through the component with the API client mocked |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | A quick double submit stores one note | Hold the first POST with `page.route`, double click Save note (and, in the second test, click then press Enter in the input), release the request, then assert one POST was sent and one list item shows the text | Given the landing page is open, When I type a note and click Save note twice quickly, Then the note appears once in the list, and once again after a page reload |
| 2 | The form accepts the next submit after a save completes | covered at Unit, see Criterion coverage | Given a note was just saved, When I type a second note and click Save note, Then both notes are in the list |

## Manual verification plan
### Criterion 1: A quick double submit of the note form stores exactly one note, shown once in the list
Prerequisites: the stack is running (backend on its configured port, frontend at http://localhost:5183) and the page is open in Chrome. To make the double click land before the save completes, open DevTools, Network tab, and set throttling to "Slow 3G".
1. Open http://localhost:5183 → the page titled "Task Notes" shows the "New note" field, the "Save note" button and the note list.
2. Type `BUG-04 double click check` in the "New note" field → the text appears in the field.
3. Double click "Save note" → the button becomes disabled (greyed by the browser) immediately after the first click, and in the DevTools Network tab exactly one `POST /api/notes` request appears.
4. Wait for the request to complete → the field clears, the button is enabled again, and `BUG-04 double click check` appears exactly once in the note list.
5. Reload the page → after the list loads, `BUG-04 double click check` still appears exactly once.
6. Type `BUG-04 enter check` in the field, click "Save note" and immediately press Enter while the field still has focus → one `POST /api/notes` in the Network tab, and after reload `BUG-04 enter check` appears exactly once.
7. Set throttling back to "No throttling", then run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 2: Once a save has completed, succeeded or failed, the form accepts the next submit again
Prerequisites: the stack is running and http://localhost:5183 is open, throttling off.
1. Type `BUG-04 first` in the "New note" field and click "Save note" → `BUG-04 first` appears in the list and the field clears.
2. Type `BUG-04 second` and click "Save note" → `BUG-04 second` appears in the list below `BUG-04 first`; the button was not stuck in a disabled state.
3. Stop the backend container (or, in DevTools Network tab, block the request URL `/api/notes`), then type `BUG-04 retry` and click "Save note" → the message "The note could not be saved. Please try again." appears, the text `BUG-04 retry` stays in the field, and the button is enabled.
4. Restart the backend (or remove the request block), then click "Save note" again → `BUG-04 retry` appears once in the list and the error message disappears.

## Scope changes

- 2026-12-05 The double-submit defect is fixed client-side only, with an in-flight guard in frontend/src/components/NoteForm.tsx (and its tests in frontend/src/components/NoteForm.test.tsx); server-side de-duplication or an idempotency key on POST /api/notes (backend/app/routers/notes.py, backend/app/services/note_service.py, backend/app/repositories/note_repository.py) is out of scope. Reason: the item has no description and no human answered the earlier question whether server-side idempotency was meant; the title names a user action in the form, de-duplicating identical text server-side would also merge two notes a user deliberately saves with the same text, and an idempotency key would add API surface no criterion asks for.
- 2026-12-05 Acceptance criteria were derived from the title alone, as the item carries no description and no human comment: criterion 1 restates the title as an outcome, criterion 2 (the guard is released after a save succeeds or fails) is an assumption that keeps TEST-03's retry-after-failure behaviour, and touches the same two files, frontend/src/components/NoteForm.tsx and frontend/src/components/NoteForm.test.tsx. Reason: no acceptance criteria were ever given by a human.
