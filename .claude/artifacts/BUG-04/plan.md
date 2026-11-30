# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (ClickUp task 123k99cx47m. The tracker description is empty, re-read with clickup_get_task including the description on 2026-11-30, and there is no docs/issues/BUG-04.md. The acceptance criteria below are derived from the title alone; the derivation is recorded under `## Scope changes`.)

## Acceptance Criteria
- [ ] 1. Submitting the note form a second time while the first save of that note is still in flight (a double click on "Save note", or a click followed by Enter in the field) sends exactly one create request, so the note is stored once and appears once in the list.
- [ ] 2. The "Save note" button is disabled while a save is in flight.
- [ ] 3. Once the save settles, success or failure, "Save note" is enabled again: after a success the next note saves normally, and after a failure the error message shows, the typed text is kept, and the user can retry.

## Re-Plan Feedback
The tracker thread was read in full on 2026-11-30 (three pages, 59 top-level comments, every reply_count 0, so no threaded replies). Every one of the 59 starts with "mayker-dev:" (PR-opened notes from earlier autonomous runs) and is ignored as a framework note per the dispatch, so no actionable human comment exists and none is carried here. No human has corrected the title-derived criteria those notes invited corrections to, so the same client-side reading stands.
No merged-since overlap: this is a first plan on main at 4bd9a928, which has no BUG-04 change (NoteForm.tsx carries no in-flight guard).

## Plan Overview
Frontend-only fix in the note form component. Today `handleSubmit` in `frontend/src/components/NoteForm.tsx` awaits `createNote` with nothing guarding re-entry, so a second submit before the first response arrives issues a second `POST /api/notes`, and the backend (correctly) stores both. The fix adds an in-flight guard to `NoteForm`: a synchronous `useRef<boolean>` flag checked and set at the top of the submit path (so two submit events dispatched before React re-renders cannot both pass), plus an `isSaving` state that disables the submit button for the duration and is cleared in a `finally` block on success and failure alike. No backend, API client or LandingPage change. Server-side de-duplication is out of scope: two notes with identical text submitted deliberately are legitimate data, and the defect is the client double-submitting one action.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` only. Add `const isSavingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`, after `event.preventDefault()`, return immediately when `isSavingRef.current` is true (no validation message change, no request). After the empty-text check passes, set `isSavingRef.current = true` and `setIsSaving(true)` before calling `createNote`; in a `finally` block reset both. Render the button with `disabled={isSaving}`. The empty-note path never sets the flag, so validation behaviour is unchanged. Keep the label "Save note" (no "Saving..." text: not asked for).
- Routes: none.
- State management: local component state plus one ref, as above; no new context or store.
- Design reference notes: AI freestyle (Design Reference mode NONE). Disabled "Save note" state: keep the existing button style and add `opacity 0.6` and `cursor not-allowed` while disabled, so the state is visible; enabled state unchanged (`bg #1a1a1a`, text `#ffffff`, `padding 0.5rem 1rem`, `radius 0.375rem`, `cursor pointer`).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged, consumed as today through `frontend/src/api/notes.ts` `createNote(text)`:
- Method: POST
- URL: /api/notes
- Request: JSON body with a `text` string (trimmed, 1 to 500 characters)
- Response: 201 with the stored note, e.g. `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight guard: chose React's own `useRef` and `useState` (already installed, `react ^18.3.1`) plus the native `disabled` attribute on the submit button over a debounce/throttle helper or a new dependency (for example lodash.debounce), because a debounce is time-based and still lets a second submit through after its window while the first request is pending; the guard must last exactly as long as the request.
- No net-new module or dependency is introduced: the change is confined to an existing component and its existing test file.

## File Manifest
### New files
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per acceptance criterion plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref plus `isSaving` state), `disabled` submit button with its disabled style, reset in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: component tests for the double submit, the disabled state and the re-enable after success and failure (the reproduction test)

No dependency changes, so no lockfile entry. Neither README.md nor docs/DEVELOPMENT.md needs an edit: no project structure, run configuration, dependency or test-infrastructure change.
Explicitly not edited: frontend/src/components/LandingPage.tsx, frontend/src/components/LandingPage.test.tsx, frontend/src/api/notes.ts, and every backend notes file (router, service, repository, schema).

## Testing Strategy
- Unit tests: Vitest + Testing Library component tests in the existing `NoteForm.test.tsx`, with `createNote` mocked (as the file already does) and a manually controlled promise so the save stays in flight while the test submits again and inspects the button. Five new tests, named in the table below.
  - Directory: frontend/src/components/ (co-located `*.test.tsx`, the project's frontend convention; `CLAUDE.md`'s `backend/tests/unit/` applies to Python)
  - Naming: `{Component}.test.tsx`
- Integration tests: not warranted. No repository, model, migration or endpoint changes (the backend storing two POSTs is correct behaviour).
  - Directory: backend/tests/integration/
- E2E tests: not warranted for this item. Every criterion is a behaviour of one component's submit handler that the component test drives through real DOM click and submit events; no navigation is involved, and holding a real backend request in flight in the browser would need request interception for no additional coverage. The existing `e2e/tests/TEST-03_simple_note_form.spec.ts` keeps covering the normal single-submit path and must stay green.
  - Directory: e2e/tests/
  - File: none for BUG-04
- UAT scenarios: one Gherkin scenario per criterion plus an edge case (submit after a failed save), and the manual UAT script from the section below.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends exactly one create request | Unit | `sends one create request when Save note is clicked twice while a save is in flight`, `sends one create request when the form is submitted again while a save is in flight` | Verifying it needs no navigation: it is the submit handler's re-entry guard, driven by real click and submit events on the rendered component with the request held pending |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables Save note while a save is in flight` | Verifying it needs no navigation: it is the button's `disabled` attribute during a pending save, read off the rendered component |
| 3 | After the save settles, success or failure, "Save note" is enabled again and the form works | Unit | `re-enables Save note after the save succeeds`, `re-enables Save note and keeps the text after the save fails` | Verifying it needs no navigation: it is the `finally` reset of the component's own state after a resolved or rejected mocked request |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | A second submit while the first save is in flight sends one create request | covered at Unit, see Criterion coverage | Given the landing page with an empty note list, When I type a note and double-click "Save note", Then the note appears once in the list and once after a reload |
| 2 | "Save note" is disabled while a save is in flight | covered at Unit, see Criterion coverage | Given a slow network, When I click "Save note" on a typed note, Then the button is disabled until the note appears |
| 3 | "Save note" is enabled again after success or failure | covered at Unit, see Criterion coverage | Given a save that failed, When the error shows, Then the text is kept and "Save note" can be clicked again |

## Manual verification plan
### Criterion 1: A second submit while the first save is in flight sends exactly one create request
Prerequisites: the app stack is running (backend on its configured port, frontend at http://localhost:5183) and the database is reachable; Chrome DevTools open on the Network tab with throttling set to "Slow 3G" so the save stays in flight long enough to act twice.
1. Open http://localhost:5183/ → the "Task Notes" page shows the "New note" field, the "Save note" button and the current note list.
2. Type `Double click check 1` in the "New note" field → the text shows in the field.
3. Double-click "Save note" quickly → the Network tab shows exactly one `POST /api/notes` request; after it completes, `Double click check 1` appears once in the list and the field is empty.
4. Type `Click then Enter check 1` in the field, click "Save note", and press Enter in the field immediately afterwards → the Network tab shows one new `POST /api/notes`; `Click then Enter check 1` appears once in the list.
5. Reload the page → `Double click check 1` and `Click then Enter check 1` each appear exactly once in the list.
6. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 2: "Save note" is disabled while a save is in flight
Prerequisites: as for Criterion 1, with "Slow 3G" throttling on.
1. Open http://localhost:5183/ → the "Save note" button shows at full opacity with a pointer cursor.
2. Type `Disabled state check` in the field and click "Save note" once → while the `POST /api/notes` is pending in the Network tab, the button appears faded (opacity 0.6), the cursor over it is "not-allowed", and clicking it again does nothing (no second request).
3. Wait for the request to complete → `Disabled state check` appears once in the list.

### Criterion 3: After the save settles, success or failure, "Save note" is enabled again
Prerequisites: as for Criterion 1; throttling may be turned off.
1. After Criterion 2's step 3, look at "Save note" → it is back at full opacity with a pointer cursor.
2. Type `After success check` and click "Save note" → one `POST /api/notes`, and `After success check` appears in the list.
3. In DevTools set the network to "Offline", type `After failure check`, and click "Save note" → the red message "The note could not be saved. Please try again." appears, the field still holds `After failure check`, and "Save note" is enabled again.
4. Set the network back to "No throttling" and click "Save note" → `After failure check` appears once in the list and the error message disappears.

## Scope changes

- 2026-11-30 Acceptance criteria derived from the item title alone, because the ClickUp description is empty and no docs/issues/BUG-04.md exists: a second submit while a save is in flight is ignored, Save note is disabled during the save, and it re-enables after success or failure; the fix touches frontend/src/components/NoteForm.tsx and frontend/src/components/NoteForm.test.tsx only, and server-side de-duplication in backend/app/routers/notes.py is not built. Reason: the title names a client double-submit, two notes with identical text are legitimate data, and no human comment on the item corrects this reading.
