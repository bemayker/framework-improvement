# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m carries no description. The acceptance criteria below are derived from the title and recorded as an assumption and scope change, per `user_story_alignment.md` Sections 2 and 4.)

## Acceptance Criteria
- [ ] Submitting the note form a second time (a second click on Save note, or Enter in the field) while the first save is still in flight sends no second `POST /api/notes`: the note is stored once and appears once in the list.
- [ ] The Save note button is disabled while a save is in flight and enabled again once that save has finished, whether it succeeded or failed.
- [ ] After a failed save the form is not left locked: the typed text is kept and the next submit sends a new `POST /api/notes`.

## Re-Plan Feedback
- Comment (tracker): every comment on the task is a mayker-dev "PR opened" note from an earlier run whose PR a sandbox reset removed → not acted on because none of them describes the defect or amends scope; they reference PRs that no longer exist.
- Assumption (scope change, no description on the item): the criteria above are derived from the title alone. "Twice quickly" is read as a second submit while the first request is still in flight (a client-side double submit), not as a content-level duplicate check: two deliberate, separate saves of the same text after the first has completed remain allowed, because rejecting identical text would be a new product rule the item does not ask for.
- Assumption: the fix is client-side only. The server has no idempotency key and adding one (schema, header, repository constraint) is out of proportion with a bug that is fully explained by the form accepting a submit while a save is pending. A server-side dedupe is therefore not planned; this keeps BUG-04 disjoint from TEST-12's notes router, service and repository.
- Merged since the last plan: n/a (fresh plan, branched from current main cfd2e3e1).

## Plan Overview
Root cause (read from `frontend/src/components/NoteForm.tsx` at cfd2e3e1): `handleSubmit` awaits `createNote(trimmedText)` with no in-flight guard, the input is only cleared after the response arrives, and the submit button is never disabled. A second click or Enter press during that window runs `handleSubmit` again with the same non-empty text and issues a second `POST /api/notes`, so the backend stores two rows and `onCreated` appends both.

Reproduction class: client-side race (double submit during an in-flight request), deterministic at unit level. It reproduces in a Vitest component test by holding `createNote`'s promise unresolved and submitting twice, and in the browser by double-clicking Save note while the POST is delayed. It is not environment-dependent and needs no backend change to reproduce or fix.

Fix: frontend only, confined to `NoteForm.tsx`. Add a synchronous in-flight guard (a `useRef<boolean>`, checked and set at the top of `handleSubmit` after validation, released in a `finally`) so a second submit returns before calling `createNote`, plus an `isSaving` state that sets the native `disabled` attribute on the submit button for the duration of the save. The ref is the guard (it is updated synchronously, so two submit events dispatched before React re-renders still see it); the `disabled` attribute is the visible signal and also stops further clicks.

**`frontend/src/components/LandingPage.tsx` is NOT touched by BUG-04**, nor `LandingPage.test.tsx`: the `onCreated` wiring there is correct, it appends exactly what the form reports, and the bug is the form reporting twice. TEST-10 (footer shows the build commit) does not need to be held behind BUG-04 on that file.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight guard via `useRef`, `isSaving` state, `disabled={isSaving}` on the `note-submit` button, a disabled button style); `frontend/src/components/NoteForm.test.tsx` (three new unit tests, named in Criterion coverage). No other component changes.
- Routes: none.
- State management: local component state only. `const savingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`: after `event.preventDefault()` return early if `savingRef.current` is true; keep the existing empty and whitespace validation unchanged (a rejected empty submit must not lock the form); then set `savingRef.current = true` and `setIsSaving(true)`, run the existing try/catch, and in `finally` set `savingRef.current = false` and `setIsSaving(false)`. The success and failure branches keep their current behaviour (clear text and call `onCreated` on success; keep text and show `SAVE_FAILED_MESSAGE` on failure). The button label stays "Save note".
- Design reference notes: AI freestyle. Disabled Save note button: keep the existing `buttonStyle` values and add, only while disabled, `cursor: not-allowed` and `opacity: 0.6`.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; listed so the builder knows what the guard protects.
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`
After the fix the form issues exactly one such request per accepted submit while a previous one is pending.

## Technology Selection
- In-flight submit guard: chose React's built-in `useRef` and `useState` (already installed) over a debounce utility or a new form library, because the need is a boolean held for the duration of one awaited call, not time-based throttling.
- Blocking repeat clicks: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS click counter or overlay, because the platform already blocks clicks and Enter-triggered implicit submission through a disabled submit button. The ref is still kept because it is updated synchronously, before React re-renders the attribute.
- No new dependency, module or component is introduced.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser regression spec, double-clicks Save note while the POST is held and asserts one POST and one list entry
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus the edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (useRef), isSaving state, disabled submit button while saving, disabled button style
- [A] frontend/src/components/NoteForm.test.tsx: unit tests for the single request on double submit, the disabled state, and re-submitting after a failure

Not touched: frontend/src/components/LandingPage.tsx and frontend/src/components/LandingPage.test.tsx (the scheduler's TEST-10 hold on that file does not apply), frontend/src/api/notes.ts, and every backend file.
No dependency changes, so no lockfile entry. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` behaviour with `createNote` mocked (the existing `vi.mock("../api/notes")` pattern in `NoteForm.test.tsx`). Use a manually resolved promise (`let resolveSave; createNoteMock.mockReturnValue(new Promise((r) => { resolveSave = r; }))`) to hold the save in flight, then submit twice with `fireEvent.click` and once with `fireEvent.submit(screen.getByTestId("note-form"))`, and assert `createNoteMock` was called once and `onCreated` once after resolving. Existing six tests must keep passing unchanged.
  - Directory: frontend/src/components/ (co-located, per `.claude/project-standards.md` Layout)
  - Naming: NoteForm.test.tsx beside NoteForm.tsx
- Integration tests: none warranted. Integration Tests are ENABLED, but the change touches no repository, model, migration or endpoint (`testing_standards.md` Section 6, questions two and three answer no).
- E2E tests: one spec reproducing the double click in a real browser. Use `page.route("**/api/notes", ...)` to hold the first POST (continue it only after the second click has been dispatched, so the race window is guaranteed rather than timing-dependent), record every `POST /api/notes` with the exact-path matcher pattern from `TEST-03_simple_note_form.spec.ts`, use a unique note text (`BUG-04 double ${randomUUID().slice(0, 8)}`), and assert exactly one POST was sent and exactly one `note-list` item has that text. The double click is attempted with `click({ clickCount: 2 })` or two `click({ force: true })` calls, because Playwright refuses a normal click on a disabled button and the point is that the browser would deliver it.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one scenario per criterion plus the edge case "a second, deliberate save of the same text after the first completed is stored as a second note".
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends no second POST; the note is stored and listed once | E2E | `stores a note once when Save note is double-clicked`, `sends one create request when the form is submitted twice before the save completes` | — |
| 2 | The Save note button is disabled while saving and enabled again after success or failure | Unit | `disables the save button while the note is saving and re-enables it after` | verifying it needs no navigation: it is a component state transition, observable on the button's disabled attribute with the save mocked |
| 3 | After a failed save the form is not locked: text kept, next submit sends a new request | Unit | `allows a new submit after a failed save` | verifying it needs no navigation: it is error-path component behaviour, reproducible only by forcing a rejected save, which the mocked client does deterministically |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Second submit during an in-flight save sends no second POST | Hold the POST with page.route, double-click Save note, release, assert one POST and one list item with the unique text | Given the landing page is open, When I type a note and click Save note twice quickly, Then the note appears once in the list |
| 2 | Save note disabled while saving, re-enabled after | covered at Unit, see Criterion coverage | Given a slow network, When I click Save note, Then the button is greyed out until the note appears |
| 3 | Form not locked after a failed save | covered at Unit, see Criterion coverage | Given the backend is stopped, When I save a note and it fails, Then the error shows, the text stays, and Save note is clickable again |

## Manual verification plan
### Criterion 1: a second submit during an in-flight save stores the note once
Prerequisites: the stack is running (backend on its configured port, frontend at http://localhost:5183), Chrome with DevTools available.
1. Open http://localhost:5183/ in Chrome → the "Task Notes" page shows the "New note" field, the Save note button and the current note list.
2. Open DevTools (F12), go to the Network tab, set the throttling dropdown to "Slow 3G" → requests now take several seconds.
3. Type `Buy oat milk` in the "New note" field → the text appears in the field.
4. Double-click Save note quickly → exactly one `notes` request with method POST appears in the Network tab.
5. Wait for the request to finish → "Buy oat milk" appears once at the end of the list and the field is empty.
6. Set throttling back to "No throttling" and reload the page → "Buy oat milk" is still listed exactly once.

### Criterion 2: Save note is disabled while saving and enabled again afterwards
Prerequisites: as Criterion 1, throttling set to "Slow 3G".
1. Type `Call the plumber` in the "New note" field and click Save note once → the button turns faded (reduced opacity) and the mouse cursor over it shows "not allowed" while the POST is pending.
2. Wait for the POST to finish → "Call the plumber" appears in the list and Save note returns to its normal solid style and is clickable.

### Criterion 3: the form is not locked after a failed save
Prerequisites: frontend running at http://localhost:5183, backend stopped (for example `docker compose stop backend`, or stop the uvicorn process), page loaded before stopping it.
1. Type `Renew passport` in the "New note" field and click Save note → the red message "The note could not be saved. Please try again." appears and the field still reads `Renew passport`.
2. Check Save note → it is in its normal solid style, not faded.
3. Start the backend again (`docker compose start backend`, or restart uvicorn) and click Save note → a new POST is sent, "Renew passport" appears once in the list, the error message disappears and the field is empty.

### Automated checks
1. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. With the stack running, run the Playwright spec `e2e/tests/BUG-04_double_submit_note.spec.ts` through the project's configured E2E command → the run passes: no failed test on its summary line, exit code 0.
