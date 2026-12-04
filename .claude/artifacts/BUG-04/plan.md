# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m carries no description, no checklist and no reproduction steps: the title is the whole item text. The acceptance criteria below are derived from the title and recorded as a scope change, see `## Re-Plan Feedback`.)

- Repro: local-automated: `npm --prefix frontend test -- src/components/NoteForm.test.tsx -t "sends a single save request when Save note is clicked twice before the first save finishes"` (source: item)

The reproduction is the item title's own steps ("save a note twice quickly"), encoded as a new Vitest test in `frontend/src/components/NoteForm.test.tsx` that drives the form's entry point (two clicks on `note-submit` while the first `createNote` promise is still pending) and asserts exactly one `createNote` call. On the current code it fails (two calls: `handleSubmit` in `frontend/src/components/NoteForm.tsx` has no in-flight guard and the button never disables), and it passes once the guard lands. Vitest's failing-test exit is 1, so `repro-check.sh` records `fail` before and `pass` after.

## Acceptance Criteria
- [ ] Clicking "Save note" a second time while the first save is still in flight sends no second `POST /api/notes`, so the note is stored once and appears once in the on-page list (and once after a reload).
- [ ] While a save is in flight the "Save note" button is disabled; it is enabled again when the save succeeds or fails, so a failed save can still be retried.

## Re-Plan Feedback
- Comment (tracker): 25 comments on the ClickUp task, all framework PR notices posted by earlier runs (plan/PR links, status notes). → Addressed by: not acted on because none carries a stakeholder requirement, correction or reproduction; they do confirm the item's description is empty and that earlier runs derived criteria from the title.
- Scope change (derived criteria): the item has no acceptance criteria, so both criteria above are derived from the title "Saving a note twice quickly stores it twice" → Addressed by: assumption recorded here per `user_story_alignment.md` Sections 2 and 4; criterion 1 is the defect itself, criterion 2 is the visible state of the guard that fixes it, including re-enabling after a failure so TEST-03's "error keeps the text" behaviour stays retryable.
- Assumption (fix location): the duplicate is produced by the client (two submits, two POSTs), so the fix is a client-side in-flight guard in `NoteForm.tsx` → Addressed by: no backend change. Server-side deduplication (idempotency key, unique constraint on text) is not planned: two notes with identical text submitted deliberately are legitimate under TEST-03, and an idempotency key would be a new API contract nothing asked for (`user_story_alignment.md` Section 3). This also keeps BUG-04 disjoint from TEST-12's notes router, service and repository.
- Merged since the last plan: n/a (fresh plan, no earlier BUG-04 plan exists in `.claude/artifacts/BUG-04/`).

## Plan Overview
Frontend-only defect fix in the note form. `NoteForm.handleSubmit` awaits `createNote` with no guard, so a second click (or a second Enter) before the response arrives sends a second `POST /api/notes` and stores a duplicate. The fix adds an in-flight flag to `NoteForm`: a `useRef<boolean>` checked and set synchronously at the top of `handleSubmit` (the authoritative guard, immune to render timing), mirrored into an `isSaving` state that sets the native `disabled` attribute on the submit button (the visible state). Both are cleared in a `finally` block, so success and failure both re-enable the form. No backend, API contract, `LandingPage.tsx` or footer change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (add the in-flight ref guard, `isSaving` state, `disabled={isSaving}` on the `note-submit` button, reset in `finally`); `frontend/src/components/NoteForm.test.tsx` (the reproduction test plus the disabled-state tests).
- Routes: none.
- State management: local component state only. `const savingRef = useRef(false)` guards `handleSubmit` (return early when true; set true before `await createNote`, false in `finally`); `const [isSaving, setIsSaving] = useState(false)` drives the button's `disabled` attribute. The empty and whitespace-only validation branch runs before the guard is set, so a rejected empty submit never disables the button. `onCreated` is still called exactly once per stored note, so `LandingPage.tsx` needs no change.
- Design reference notes: AI freestyle. Design Reference mode is NONE. The disabled button keeps the existing `buttonStyle` values and adds `opacity: 0.6` and `cursor: "not-allowed"` while `isSaving` is true; no other visual change.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: POST (unchanged, from TEST-03)
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`

The contract is unchanged; this fix only guarantees the frontend sends it once per user save.

## Technology Selection
- In-flight guard: chose a React `useRef` boolean plus `useState` (React is already installed) over a debounce or throttle helper (lodash or a new dependency), because a debounce is time-based and still lets a second submit through after its window if the backend is slow, while an in-flight flag blocks exactly for the request's lifetime.
- Disabled state: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS-only click-swallowing overlay or a custom spinner component, because a disabled default button also blocks implicit (Enter key) form submission per the HTML form spec, with no extra code.
- No net-new module or dependency is introduced: no lockfile change.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright spec, double-clicking "Save note" against the real stack stores and lists the note once
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight ref guard, `isSaving` state, `disabled` on the submit button, reset in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test (two clicks, one `createNote` call) and disabled-state tests (disabled during save, re-enabled after success and after failure)

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest + Testing Library, the existing pattern in `NoteForm.test.tsx`). Use a manually resolved promise (`new Promise` whose resolve/reject the test holds) so the save stays in flight while the second click happens.
  - Directory: `frontend/src/components/` (frontend tests sit beside the code, per `.claude/project-standards.md`)
  - Naming: `NoteForm.test.tsx` (existing file)
- Integration tests: not warranted. No repository, model, migration or endpoint changes; the backend correctly stores what it receives, and the defect is the number of requests sent.
  - Directory: `backend/tests/integration/` (no change)
- E2E tests: one spec for criterion 1 against the real stack. Delay the `POST /api/notes` with `page.route` that waits on a test-held promise and then calls `route.continue()` (the request still reaches the real backend), double-click `note-submit`, release the route, then assert exactly one recorded `POST /api/notes`, exactly one list item with the unique text, and still exactly one after `page.reload()`. Uses `data-testid` locators and a `randomUUID` suffix like the TEST-03 spec, no fixed waits.
  - Directory: `e2e/tests/`
  - File: `BUG-04_double_submit_note.spec.ts`
- UAT scenarios: one scenario per criterion plus one edge case (a failed save re-enables the button and the retry stores one note).
  - Directory: `e2e/uat/scenarios/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second click while the first save is in flight sends no second POST; the note is stored and listed once | E2E | `stores a note once when Save note is double-clicked`, `sends a single save request when Save note is clicked twice before the first save finishes` | — |
| 2 | "Save note" is disabled while a save is in flight and enabled again after success or failure | Unit | `disables Save note while a save is in flight and re-enables it after the save succeeds`, `re-enables Save note after a failed save so the note can be retried` | verifying it needs no navigation and no backend: it is the form component's own state rule, observable on the rendered button with the client mocked |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Second click in flight sends no second POST; stored and listed once | Delay POST via `page.route` then continue; dblclick `note-submit`; count POSTs (1), count `note-list-item-*` with the text (1), reload, count again (1) | Given the landing page is open, When I type a note and click "Save note" twice quickly, Then the note appears once in the list and once after reload |
| 2 | Button disabled in flight, re-enabled after success or failure | covered at Unit, see Criterion coverage | Given a save is in progress, Then "Save note" is disabled; When the save finishes or fails, Then "Save note" is enabled again |

## Manual verification plan
### Criterion 1: A second click while the first save is in flight sends no second POST; the note is stored and listed once
Prerequisites: the stack is running (backend on its configured port with PostgreSQL, frontend at http://localhost:5183). Browser DevTools open on the Network tab, filtered to `notes`, with throttling set to "Slow 3G" so the save stays in flight long enough to click twice.
1. Navigate to `http://localhost:5183/` → the "Task Notes" heading, the "New note" field and the "Save note" button are visible; the Network tab shows one `GET /api/notes`.
2. Type `BUG-04 double click check` in the "New note" field → the text is shown in the field.
3. Double-click "Save note" quickly → exactly one `POST /api/notes` row appears in the Network tab (status 201 once it completes).
4. Wait for the request to finish → `BUG-04 double click check` appears exactly once in the notes list and the field is empty.
5. Set throttling back to "No throttling" and reload the page → `BUG-04 double click check` is still listed exactly once.
6. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repo root → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 2: "Save note" is disabled while a save is in flight and enabled again after success or failure
Prerequisites: as for criterion 1, with "Slow 3G" throttling on.
1. Navigate to `http://localhost:5183/`, type `BUG-04 disabled check` in "New note" and click "Save note" once → the button turns greyed out and cannot be clicked while the request is pending.
2. Wait for the request to finish → the button is clickable again, `BUG-04 disabled check` is listed once and the field is empty.
3. In DevTools set the network to "Offline", type `BUG-04 retry check` and click "Save note" → the button greys out, then the message "The note could not be saved. Please try again." appears, the text stays in the field and the button is clickable again.
4. Set the network back to "No throttling" and click "Save note" → `BUG-04 retry check` is listed exactly once and the error message disappears.
