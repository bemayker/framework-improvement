# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> Saving a note twice quickly stores it twice
>
> (The tracker description is empty and there is no `docs/issues/BUG-04.md`; the acceptance criteria below are derived from the title, see `## Re-Plan Feedback`.)

## Acceptance Criteria
- [ ] 1. A second submit of the note form while the first save is still in flight (a double click on "Save note", or a click followed by Enter) sends no second `POST /api/notes`, so the note is stored and listed once.
- [ ] 2. The "Save note" button is disabled while a save is in flight.
- [ ] 3. Once the save settles, succeeded or failed, the button is enabled again and the next submit is sent normally.

## Re-Plan Feedback
- Scope assumption (empty description, no local item file): the criteria are derived from the title "Saving a note twice quickly stores it twice" → Addressed by: criteria 1 to 3 above, limited to one NoteForm instance in one tab. Criterion 3 exists so the guard cannot leave the form permanently locked, which would be a regression of TEST-03.
- Scope assumption: the fix is client-side only (NoteForm) → Addressed by: no backend change. Server-side de-duplication by note text is not built, because two notes with the same text are legitimate, and a duplicate POST sent outside the form (two tabs, a script) is out of scope. If server-side idempotency was meant, that is a follow-up item with its own criterion.
- Comment (tracker): 73 comments read across three pages (newest first, last page 23 comments), none with threaded replies. Every one is a framework bot post ("mayker-dev: PR opened for BUG-04 ..." or "Pull request: ..."), from earlier sandbox runs → not acted on because none carries a human instruction or correction. Their repeated text ("ignores a second submit while a save is in flight and disables Save note until it settles"; "server-side de-duplication is out of scope") agrees with the assumptions above, so nothing in them contradicts this plan.

## Plan Overview
Frontend-only defect fix in `frontend/src/components/NoteForm.tsx`. `handleSubmit` currently awaits `createNote` with no in-flight guard, so a second submit before the first response returns sends a second POST and stores the note twice. Add a synchronous in-flight guard (a `useRef` flag, checked and set before the request) plus an `isSaving` state that drives `disabled` on the submit button; both reset in a `finally` block so success and failure re-enable the form. A reproduction test in `NoteForm.test.tsx` drives two submits against a deferred `createNote` mock and fails before the fix.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx`: add `const savingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`, after `event.preventDefault()`, return immediately when `savingRef.current` is true. The empty/whitespace validation stays before the guard is set (an empty submit sends nothing and never locks the form). Set `savingRef.current = true` and `setIsSaving(true)` immediately before `createNote`, and in a `finally` reset both to false. Button gets `disabled={isSaving}`. The ref is the guard (it changes synchronously, so a second event in the same tick sees it); the state only renders the disabled button. Existing behaviour unchanged: trim, clear input on success, keep text and show `SAVE_FAILED_MESSAGE` on failure, `onCreated` called once with the stored note.
- Routes: none.
- State management: local component state plus one ref, no new store.
- Design reference notes: AI freestyle. Disabled "Save note" button: same `buttonStyle` plus `opacity: 0.6` and `cursor: "not-allowed"` while `isSaving` (enabled state unchanged: `cursor: "pointer"`, opacity 1).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; the form keeps using the existing endpoint through `frontend/src/api/notes.ts` → `createNote`.
- Method: POST
- URL: /api/notes
- Request: `{ "text": "Buy milk" }`
- Response: 201, `{ "id": 7, "text": "Buy milk" }`

## Technology Selection
- In-flight guard: chose React's built-in `useRef` and `useState` (already installed) over a debounce/throttle utility or a new dependency, because the need is "one request at a time", which a boolean flag covers exactly; a time-based debounce would still allow a duplicate on a response slower than its window.
- Disabled button: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS click-swallowing wrapper; the native attribute also blocks implicit (Enter) submission through a disabled default button, while the ref guard covers any submit event that still arrives.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (save failure re-enables the form)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: synchronous in-flight guard (ref), `isSaving` state, `disabled` and disabled style on the submit button, `finally` reset
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test (fails before the fix) and the criterion 2 and 3 tests, using a deferred `createNote` mock

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure. `LandingPage.tsx` and `LandingPage.test.tsx` are deliberately untouched: the guard lives entirely in NoteForm, and NoteForm's own test file is the narrowest place to cover it.

## Testing Strategy
- Unit tests (Vitest + Testing Library component tests, co-located): in `NoteForm.test.tsx`, mock `createNote` with a promise the test resolves or rejects by hand, so the save stays in flight while the test acts. Reproduction: click "Save note", then fire a second submit (a second click and a form submit event, standing in for Enter) before resolving; assert `createNote` was called once and `onCreated` once. Before the fix this asserts 2 calls and fails.
  - Directory: frontend/src/components/ (co-located, per `.claude/project-standards.md` Layout)
  - Naming: `{Component}.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (the backend is untouched).
  - Directory: backend/tests/integration/
- E2E tests: no new spec. Every criterion is covered at the component tier (see Criterion coverage); the existing `e2e/tests/TEST-03_simple_note_form.spec.ts` keeps covering the normal single-submit path end to end and must stay green.
  - Directory: e2e/tests/
  - File: none for BUG-04
- UAT scenarios: one per criterion plus the save-failure edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while a save is in flight sends no second POST | Unit | `ignores a second submit while the first save is in flight` | verifying it needs no navigation: the guard is NoteForm's own state, and a component test holds the save in flight deterministically with a deferred mock, which a browser run could only approximate with network timing |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables the save button while a save is in flight` | verifying it needs no navigation: it is a rendered attribute of one component, asserted while the deferred save is pending |
| 3 | After the save settles (success or failure) the button is enabled and the next submit is sent | Unit | `re-enables the save button and sends the next submit after a save succeeds`, `re-enables the save button after a save fails` | verifying it needs no navigation: it is the component's state reset in `finally`, asserted after resolving or rejecting the deferred mock |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Second submit while in flight sends no second POST | covered at Unit, see Criterion coverage | Given the landing page with a slow network, When I click "Save note" twice quickly on "Buy milk", Then "Buy milk" appears once in the list |
| 2 | Button disabled while in flight | covered at Unit, see Criterion coverage | Given a save in flight, Then the "Save note" button is disabled |
| 3 | Button re-enabled after the save settles | covered at Unit, see Criterion coverage | Given a save that finished (or failed), When I type another note and click "Save note", Then it is saved |

## Manual verification plan
### Criterion 1: A second submit while a save is in flight sends no second POST
Prerequisites: the app stack is running (frontend at http://localhost:5183, backend and database up); Chrome DevTools open on the Network tab with throttling set to "Slow 3G", so a save stays in flight for a few seconds.
1. Navigate to http://localhost:5183/ → the "Task Notes" page shows the "New note" field and the "Save note" button, and the note list below.
2. Enter `BUG-04 double click` in the "New note" field → the text is shown in the field.
3. Double-click "Save note" quickly → the Network tab shows exactly one `POST /api/notes` request.
4. Wait for the request to finish → `BUG-04 double click` appears exactly once in the note list and the field is empty.
5. Enter `BUG-04 click then enter`, click "Save note" and press Enter immediately while the field still has focus → exactly one `POST /api/notes` in the Network tab, and the note appears once in the list.
6. Reload the page → each of the two notes is still listed exactly once.

### Criterion 2: "Save note" is disabled while a save is in flight
Prerequisites: as for criterion 1 ("Slow 3G" throttling on).
1. Navigate to http://localhost:5183/ → the "Save note" button is enabled (pointer cursor on hover).
2. Enter `BUG-04 disabled check` and click "Save note" once → while the `POST /api/notes` is pending, the button is dimmed and shows a not-allowed cursor on hover; clicking it again does nothing and adds no request in the Network tab.

### Criterion 3: After the save settles the button is enabled and the next submit is sent
Prerequisites: as for criterion 1 ("Slow 3G" throttling on).
1. Navigate to http://localhost:5183/, enter `BUG-04 first`, click "Save note" and wait for the request to finish → the note is listed, the field is empty, and the button is enabled again (full opacity, pointer cursor).
2. Enter `BUG-04 second` and click "Save note" → a new `POST /api/notes` is sent and `BUG-04 second` appears once in the list.
3. In the Network tab, switch throttling to "Offline", enter `BUG-04 offline` and click "Save note" → the message "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again.
4. Switch throttling back to "No throttling" and click "Save note" → the request is sent, `BUG-04 offline` appears once in the list and the error message disappears.
5. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
