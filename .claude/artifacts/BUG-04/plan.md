# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (ClickUp task 123k99cx47m. The tracker item carries a title only: its description, checklists and custom fields are empty, and it has no comments. The acceptance criteria below are derived from the title and the code; see Assumptions.)

## Acceptance Criteria
- [ ] Submitting the note form a second time while the first save of that note is still in flight sends no second save request, so the note is stored once and appears once in the list.
- [ ] Once a save has finished, successfully or not, the form accepts the next submit again (a failed save can be retried, a new note can be saved).

### Assumptions (title-only item)
- The defect is the client-side double submit: `NoteForm.handleSubmit` (frontend/src/components/NoteForm.tsx) has no in-flight guard, so a double click or a second Enter press before `createNote` resolves issues a second `POST /api/notes`, and the backend correctly stores both. The fix is therefore in the form, not the API.
- No server-side deduplication (idempotency key, unique constraint on note text) is planned: two identical notes saved on purpose are legitimate, and a server-side dedupe is a product change the item does not ask for (`user_story_alignment.md` Section 3). It would also collide with TEST-12's notes router, service and repository files.
- The visible signal while saving is the Save note button being disabled; no spinner or "Saving..." text is added.

## Plan Overview
Frontend-only fix in one component. `NoteForm` gains a synchronous in-flight guard (a `useRef<boolean>`, set before `await createNote(...)` and cleared in a `finally`) so any submit that arrives while a save is pending returns immediately, whichever way it arrives (button click or Enter key). A mirrored `isSaving` state disables the Save note button for the same window, so the user sees why the second click does nothing. The ref, not the state, is the guard: two submit events dispatched in the same tick both read the stale `isSaving` value from the closure, which is exactly the race this bug is. No backend, API, or LandingPage change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight ref guard, `isSaving` state, `disabled={isSaving}` on the `note-submit` button, a disabled button style); `frontend/src/components/NoteForm.test.tsx` (the reproduction and the re-enable tests).
- Routes: none.
- State management: local component state only. `const isSavingRef = useRef(false)` guards `handleSubmit`; `const [isSaving, setIsSaving] = useState(false)` drives the button's `disabled` prop. Both are set true immediately after the empty-text validation passes and reset in a `finally` block around `createNote`. The empty-note validation path never sets them.
- Design reference notes: AI freestyle (Design Reference mode NONE). Disabled Save note button: keeps the existing `buttonStyle` and adds `opacity: 0.6` and `cursor: "not-allowed"` while disabled.

## Backend Plan
No backend changes required.

## API Contract
Unchanged. `POST /api/notes` with `{"text": string}` returns 201 with `{"id": number, "text": string}`; the fix only guarantees the frontend sends it once per user save.

## Technology Selection
- In-flight guard: chose React's built-in `useRef` plus the native `disabled` attribute on the existing `<button>` over a debounce/throttle utility or a new dependency (none is installed for it, and a debounce would still allow a second request after its window if the server is slow); no new dependency.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios for the two criteria plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/BUG-04/uat_script.md: the build's copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: synchronous in-flight guard, `isSaving` state, disabled Save note button while a save is pending, reset in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test (two submits while the first save is pending send one request) and re-enable tests after success and failure

No dependency changes, so no lockfile entry. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure. No E2E spec file: every criterion is covered at unit tier (see Criterion coverage). frontend/src/components/LandingPage.tsx and frontend/src/api/notes.ts are deliberately not touched.

## Testing Strategy
- Unit tests: `NoteForm` component tests in Vitest with `createNote` mocked (the existing `vi.mock("../api/notes")` pattern). The reproduction holds `createNote` on a manually resolved promise, dispatches two `submit` events on `note-form` (submit events, not clicks, so the test proves the ref guard and not only the disabled button), asserts one call, then resolves and asserts one `onCreated`.
  - Directory: frontend/src/components/ (colocated, per project-standards.md Layout)
  - Naming: NoteForm.test.tsx
- Integration tests: not warranted: no repository, model, migration or router changes (`testing_standards.md` Section 6).
- E2E tests: not warranted for this item: both criteria are fully observable at the component boundary with a mocked client, and a browser reproduction would need an artificially delayed backend to open the race window. The existing TEST-03 spec keeps covering the single-save path through the browser and must stay green.
  - Directory: e2e/tests/
  - File: none for BUG-04
- UAT scenarios: double-click Save note under a throttled network stores one note; a failed save can be retried; edge case: Enter pressed twice quickly.
  - Directory: e2e/uat/scenarios/

Reproduction: class local-automated. Command: `npm --prefix frontend test -- src/components/NoteForm.test.tsx`. Before the fix, `sends one save request when the form is submitted twice before the first save finishes` fails (`createNote` called twice); after the fix the run passes.

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends no second request; the note is stored and listed once | Unit | `sends one save request when the form is submitted twice before the first save finishes`, `disables the Save note button while a save is in flight` | Verifying it needs no navigation: the race is between two submit events and one pending `createNote` promise inside NoteForm, which a component test reproduces deterministically, whereas a browser run needs an artificially slowed backend to open the window |
| 2 | After a save finishes, successfully or not, the form accepts the next submit | Unit | `accepts the next submit after a successful save`, `accepts a retry after a failed save` | Verifying it needs no navigation: it is the guard's reset in the component's `finally`, observable as a second `createNote` call against the mock |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Second submit during an in-flight save sends no second request | covered at Unit, see Criterion coverage | Given the landing page under a slow network, When I type a note and double-click Save note, Then the note appears once in the list and once after a reload |
| 2 | Form accepts the next submit once the save finished | covered at Unit, see Criterion coverage | Given a save just failed with the backend stopped, When the backend is back and I click Save note again, Then the note is saved and listed once |

## Manual verification plan
### Criterion 1: A second submit while the first save is in flight sends no second request
Prerequisites: the app stack is running (frontend at http://localhost:5183, backend reachable); Chrome with DevTools open on the Network tab.
1. Open `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the Save note button and the current note list.
2. In DevTools Network, set throttling to `Slow 3G` → the throttling dropdown reads Slow 3G.
3. Type `BUG-04 double click check` in the New note field → the text appears in the field.
4. Double-click Save note quickly → the button turns semi-transparent and unclickable right after the first click; the Network tab shows exactly one `POST notes` request.
5. Wait for the request to finish → the field clears, `BUG-04 double click check` appears once at the end of the list, and the button is enabled again.
6. Set throttling back to `No throttling` and reload the page → `BUG-04 double click check` is still listed exactly once.
7. Repeat steps 2 and 3 with the text `BUG-04 enter key check`, then press Enter twice quickly in the field → one `POST notes` request in the Network tab and the note listed once.

### Criterion 2: Once a save has finished, the form accepts the next submit
Prerequisites: the app stack is running and the landing page is open at `http://localhost:5183/` with DevTools Network open.
1. In DevTools Network, enable `Offline` → the throttling dropdown reads Offline.
2. Type `BUG-04 retry check` and click Save note → the message "The note could not be saved. Please try again." appears, the text stays in the field, and the Save note button is enabled again.
3. Switch throttling back to `No throttling` and click Save note → the error message disappears, the field clears, and `BUG-04 retry check` appears once in the list.
4. Type `BUG-04 second note` and click Save note → it is saved and listed below `BUG-04 retry check`, showing the form accepts a new save after a successful one.
5. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run reports no failed or errored test and exits 0.
