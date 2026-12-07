# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice (ClickUp task 123k99cx47m, defect). The tracker item carries no description and no comments; the title is the whole feature text.

## Acceptance Criteria
- [ ] Submitting the note form twice in quick succession (double-clicking "Save note", or pressing Enter twice) sends one save request and stores the note once, and it appears once in the list.
- [ ] While a save is in flight, the "Save note" button is disabled.
- [ ] Once the save finishes, whether it succeeded or failed, the "Save note" button is enabled again and a further submission is sent (a failed save can be retried).

## Re-Plan Feedback
- Assumption (empty tracker description): the three criteria above are derived from the title alone. Criterion 1 is the defect itself; criteria 2 and 3 make the fix observable and keep it from locking the form, and are the minimum a fix needs to be verifiable. No server-side idempotency key, dedupe by text, or uniqueness constraint is planned: two identical notes saved deliberately (two separate submissions) are legitimate, and a server-side change would also collide with TEST-12's notes router, service and repository. Recorded here as a scope decision rather than a blocking question.
- Merged since the last plan: n/a (fresh plan on current main 105840e8; an earlier run's BUG-04 code was removed by reset faa339f6, so nothing of it is on main and nothing is reused).

## Plan Overview
The defect is in `frontend/src/components/NoteForm.tsx`: `handleSubmit` awaits `createNote` with no in-flight guard, so a second submit event fired before the first response arrives issues a second `POST /api/notes`, and the backend stores both. The fix is frontend only: an in-flight guard held in a `useRef` (synchronous, so two submit events dispatched in the same tick cannot both pass it, which a `useState` flag read from a stale closure would allow), plus an `isSaving` state that drives the native `disabled` attribute on the submit button so the user sees the form is busy. The guard is released in a `finally` block so both success and failure re-enable the form. No backend, API or LandingPage change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (add `isSubmittingRef` guard and `isSaving` state; early return in `handleSubmit` when a save is in flight; set both before `createNote`, clear both in `finally`; `disabled={isSaving}` on the `note-submit` button, with `cursor: "not-allowed"` and `opacity: 0.6` applied while disabled so the state is visible). The empty/whitespace validation path stays before the guard and sends nothing, unchanged.
- Routes: none.
- State management: local component state (`useState`) for the rendered disabled state, `useRef` for the synchronous re-entry guard. No new context or store.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged; this fix only changes how often the frontend calls it.
- Method: POST
- URL: /api/notes
- Request: JSON body with one field, `text` (string, 1 to 500 characters after trimming)
- Response: 201 with the stored note, e.g. `{"id": 7, "text": "Buy milk"}`

## Technology Selection
- In-flight submit guard: chose a React `useRef` boolean plus the native `disabled` attribute on the existing `<button type="submit">` over a debounce/throttle helper or a new dependency (lodash.debounce, a form library); the native attribute blocks clicks with no code, and the ref covers the Enter-key and same-tick submit path the attribute cannot. No new dependency.
- No other net-new component, module or dependency: the E2E spec uses the installed `@playwright/test`, the unit tests the installed `vitest` and `@testing-library/react`.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser spec double-submitting the note form and asserting one POST and one stored note
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus one edge case
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the artifact copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref plus isSaving state), disabled submit button while saving, released in finally
- [A] frontend/src/components/NoteForm.test.tsx: three unit tests for the guard, the disabled state and re-enable after failure (the reproduction)

No dependency changes, so no lockfile entry. README.md and docs/DEVELOPMENT.md need no edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (existing `vi.mock("../api/notes")` pattern), using a deferred promise so the save stays in flight while the test acts.
  - Directory: frontend/src/components/ (colocated, per project-standards.md Layout)
  - Naming: NoteForm.test.tsx (existing file)
- Integration tests: not warranted. No router, service, repository or schema changes; the backend correctly stores each request it receives.
  - Directory: backend/tests/integration/ (no file added)
- E2E tests: criterion 1 only, double-clicking "Save note" in the real app with the first POST held by `page.route` until both clicks have happened (released with `route.continue()`, no fixed timeout), then counting POSTs and list items.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus one edge case (Enter pressed twice).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | Two quick submissions send one save request and store the note once | E2E | `stores a note once when Save note is double-clicked`, `sends one save request when the form is submitted twice before the first save finishes` | — |
| 2 | The Save note button is disabled while a save is in flight | Unit | `disables the save button while a save is in flight` | verifying it needs no navigation: it is the component's rendered state while a mocked save is pending, observable in jsdom |
| 3 | After the save finishes, success or failure, the button is enabled and a further submit is sent | Unit | `re-enables the save button and allows a retry after a failed save` | verifying it needs no navigation: it is the component's state after a mocked rejection and a second mocked call count |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Two quick submissions store the note once | Hold the first POST with `page.route`, double-click `note-submit`, release, assert one recorded POST and one `note-list-item-*` with the unique text, then reload and assert still one | Given the landing page is open, When I type a note and double-click Save note, Then the note appears in the list once, also after a reload |
| 2 | Button disabled while saving | covered at Unit, see Criterion coverage | Given a save is in progress, When I look at Save note, Then it is disabled |
| 3 | Re-enabled after success or failure | covered at Unit, see Criterion coverage | Given a save failed, When the error shows, Then Save note is enabled and clicking it sends the note again |

## Manual verification plan
### Criterion 1: Two quick submissions send one save request and store the note once
Prerequisites: app stack running (frontend at http://localhost:5183, backend and database up); browser DevTools open on the Network tab, filtered to `notes`.
1. Navigate to `/` → the "Task Notes" landing page shows the "New note" field, the "Save note" button and the notes list.
2. Type `BUG-04 double click check` in the "New note" field → the text shows in the field.
3. Double-click "Save note" as fast as you can → the Network tab shows exactly one `POST /api/notes` with status 201; the field clears; `BUG-04 double click check` appears once in the list.
4. Type `BUG-04 enter twice check` in the field, click into it, and press Enter twice quickly → one `POST /api/notes`; the note appears once.
5. Reload the page → each of the two notes is listed exactly once.

### Criterion 2: The Save note button is disabled while a save is in flight
Prerequisites: as criterion 1; in DevTools Network, set throttling to "Slow 3G" so the save takes several seconds.
1. Navigate to `/`, type `BUG-04 slow save` in the "New note" field.
2. Click "Save note" once → while the request is pending, the button is greyed out (reduced opacity, not-allowed cursor) and further clicks do nothing; the Network tab still shows a single `POST /api/notes`.
3. Wait for the request to finish → the note appears once and the button returns to its normal look.

### Criterion 3: After the save finishes, success or failure, the button is enabled and a further submit is sent
Prerequisites: as criterion 1.
1. Navigate to `/`, type `BUG-04 retry check` in the field.
2. In DevTools Network, switch throttling to "Offline", then click "Save note" → the red message "The note could not be saved. Please try again." appears, the text stays in the field, and "Save note" is enabled again.
3. Switch throttling back to "No throttling" and click "Save note" → one new `POST /api/notes` returns 201 and `BUG-04 retry check` appears once in the list.
4. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
