# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task carries no description. The acceptance criteria below are derived from the title and recorded as an assumption under Re-Plan Feedback.)

Planned against: `main` at `1aece5caf6016fdcf524ed81b34c712275105b02` (includes #1212 BUG-01 and #1213 TEST-09). Repro: local-automated: `npm --prefix frontend test -- src/components/NoteForm.test.tsx` (source: item title; paths relative to the worktree root).

## Acceptance Criteria
- [ ] Submitting the note form twice in quick succession for one note (a double click on "Save note", or a click followed by Enter) sends one save request, stores the note once, and shows it once in the note list.
- [ ] While a save is in flight, the "Save note" button is disabled and any further submit of the form sends no request.
- [ ] Once the save settles, the form accepts the next submit: after a success the button is enabled again with an empty field; after a failure the button is enabled again, the typed text is kept and the existing error message is shown.

## Re-Plan Feedback
- Comment (tracker): none from a human. The thread holds 68 top-level comments (three pages: 25, 25, 18), every one a framework note ("mayker-dev: PR opened for BUG-04 ..." or "[mayker-dev] Pull request opened ..."), all with reply_count 0, so no threaded replies exist. → Addressed by: nothing to act on; the framework notes were read and excluded.
- Assumption (no description, no human comment): the defect is the client-side double submit in `NoteForm` (no in-flight guard, so two submit events before the first `createNote` resolves send two POSTs). → Addressed by: an in-flight guard in `NoteForm`; server-side de-duplication of identical note text is out of scope, because two notes with the same text are legitimate and no criterion asks for idempotency keys.
- Merged since the last plan: n/a (fresh plan; no prior BUG-04 plan exists on this checkout, branched from current main at 1aece5ca).

## Plan Overview
Frontend-only fix in `frontend/src/components/NoteForm.tsx`. Today `handleSubmit` awaits `createNote` with no guard, so a second submit event arriving before the first request resolves issues a second POST and a second stored note. The fix adds a synchronous in-flight guard (a `useRef<boolean>`, set before the request and cleared in `finally`) that makes a second submit return early, plus an `isSaving` state that disables the "Save note" button while the request is pending. The ref is the actual guard, because React state updates are not visible to a second event handler fired in the same tick; the state only drives the disabled rendering. No backend, API or schema change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (add `isSavingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`; in `handleSubmit`, after `preventDefault`, return early when `isSavingRef.current` is true; run the existing empty-text validation unchanged; set the ref and state to true before `createNote`, reset both in a `finally`; render the button with `disabled={isSaving}` and `aria-busy={isSaving}`, and a disabled style variant). Tests beside it in `frontend/src/components/NoteForm.test.tsx`.
- Routes: none.
- State management: local component state plus one ref, as above. The guard keeps the label "Save note" unchanged (no label swap), so existing TEST-03 specs and UAT text stay valid.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: POST (existing, unchanged)
- URL: /api/notes
- Request: `{ "text": string }` (1 to 500 characters after trimming)
- Response: 201 with the stored note, e.g. `{ "id": 7, "text": "Buy milk" }`. This fix changes how many times the client calls it, never its shape.

## Technology Selection
- In-flight submit guard: chose React's built-in `useRef` plus `useState` and the native `disabled` attribute on the existing `<button>` over a debounce/throttle utility or a new form library, because the installed React covers it in a few lines and a time-based debounce would still let a slow second request through.
- No new dependency, module or component is introduced; the E2E spec uses the installed `@playwright/test` route API (`page.route`) to hold the POST open, chosen over a test-only backend delay endpoint.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser spec double-clicking "Save note" while the POST is held open, asserting one POST and one list item
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref), `isSaving` state, `disabled` and `aria-busy` on the submit button, disabled button style
- [A] frontend/src/components/NoteForm.test.tsx: component tests for the double submit, the disabled state and re-enabling after success and failure (also the reproduction test)

No lockfile changes: no dependency is added or changed.
Neither README.md nor docs/DEVELOPMENT.md changes: the fix alters no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked to a promise the test resolves or rejects by hand (Vitest + Testing Library, existing pattern in the file).
  - Directory: frontend/src/components/ (tests beside each component, per project-standards.md Layout)
  - Naming: NoteForm.test.tsx
- Integration tests: none warranted. No router, repository or model changes; the backend already stores each POST it receives, which is correct behaviour.
  - Directory: backend/tests/integration/
- E2E tests: one spec for criterion 1, the user-visible double click against the real app, with `page.route` delaying the POST so the second click lands while the first save is in flight (deterministic, no hardcoded waits).
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus an edge case (click then Enter).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A quick double submit sends one request, stores the note once and lists it once | E2E | `stores a double-clicked note once`, `sends one save request when the form is submitted twice before the first save settles` | — |
| 2 | The button is disabled and further submits send nothing while a save is in flight | Unit | `disables the save button while a save is in flight`, `sends one save request when the form is submitted twice before the first save settles` | verifying it needs no navigation: it is component state, checked deterministically with a pending mocked promise |
| 3 | The form accepts the next submit after success or failure, keeping the text on failure | Unit | `accepts the next submit once a save succeeds`, `re-enables the save button and keeps the text when a save fails` | verifying it needs no navigation: it is the component's settle logic, and a failure is only reproducible deterministically with a mocked rejection |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Quick double submit stores the note once | Hold `POST /api/notes` open with `page.route`, fill a unique text, `dblclick` "Save note", release, assert exactly one POST was recorded and exactly one list item carries the text | Given the landing page, When I type a note and double-click "Save note", Then the note appears once in the list |
| 2 | Button disabled and submits ignored while saving | covered at Unit, see Criterion coverage | Given a save in flight, When I press Enter again, Then nothing more is sent and "Save note" stays disabled |
| 3 | Form accepts the next submit after the save settles | covered at Unit, see Criterion coverage | Given a save just finished, When I type another note and click "Save note", Then it is saved too |

## Manual verification plan
### Criterion 1: A quick double submit stores the note once
Prerequisites: the app stack is running (backend on http://localhost:8010, frontend on http://localhost:5183); browser DevTools open on the Network tab, filtered to `notes`.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the current note list.
2. Type `Double click check 1` in the "New note" field → the text is in the field.
3. Double-click "Save note" as fast as you can → exactly one `POST /api/notes` row appears in the Network tab (status 201).
4. Look at the note list → `Double click check 1` appears exactly once, and the field is empty.
5. Type `Click then Enter check`, click "Save note" and immediately press Enter → again one `POST /api/notes` row, and the note appears once in the list.
6. Reload the page → each of the two notes still appears exactly once.

### Criterion 2: Button disabled and submits ignored while saving
Prerequisites: as for Criterion 1; in DevTools Network tab set throttling to `Slow 3G` so the save stays in flight for a few seconds.
1. Navigate to `http://localhost:5183/` → the page loads (slowly).
2. Type `Slow save check` in "New note" and click "Save note" → the button turns greyed out and cannot be clicked while the request is pending.
3. While it is greyed out, click it again and press Enter in the field → no second `POST /api/notes` row appears.
4. Wait for the request to finish → `Slow save check` appears once in the list and the button is clickable again.
5. Set throttling back to `No throttling`.

### Criterion 3: The form accepts the next submit after the save settles
Prerequisites: as for Criterion 1.
1. Navigate to `http://localhost:5183/`, type `First after settle` and click "Save note" → the note appears in the list, the field is empty and "Save note" is enabled.
2. Type `Second after settle` and click "Save note" → it is saved too and appears once in the list.
3. Stop the backend (`docker compose stop backend`), type `Save while down` and click "Save note" → the message "The note could not be saved. Please try again." appears, the field still reads `Save while down`, and "Save note" is enabled again.
4. Start the backend (`docker compose start backend`) and click "Save note" → the note is saved, appears once, and the error message disappears.
5. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: no failed or errored test on its summary line, exit code 0.
