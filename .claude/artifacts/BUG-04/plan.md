# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (ClickUp task 123k99cx47m. The tracker description is empty and `docs/issues/BUG-04.md` does not exist, so the title is the whole authored text. Defect item, depends on TEST-03, which built the note form.)

## Acceptance Criteria
- [ ] 1. Submitting a note twice in quick succession on the landing page (a double click on "Save note", or a click followed by Enter) while the first save is still in flight sends exactly one create request and stores, and lists, exactly one note.
- [ ] 2. Once that save settles, success or failure, the form accepts the next submit: after a failed save, clicking "Save note" again sends a new create request (the note can be retried), and after a successful save the next note can be saved.

### Scope change: criteria derived from the title
No authored acceptance criteria exist (empty tracker description, no local item file). Per `user_story_alignment.md` Sections 2 and 4, the two criteria above are a reasonable, minimal reading of the title, recorded here as a scope change rather than blocking:
- Assumed: the defect is the note form on the landing page sending a second `POST /api/notes` while the first is pending. The fix is client-side, in `NoteForm` only.
- Assumed out of scope: server-side de-duplication or idempotency of `POST /api/notes`. Two notes with the same text are legitimate, and nothing in the title asks for an idempotency key; adding one would be gold plating and would also collide with TEST-12's notes router and service work.
- Assumed out of scope: two browser tabs submitting at once, and a duplicate POST sent outside the form (curl, API client).
- Criterion 2 is included only so the fix cannot lock the form: an in-flight guard that never releases would satisfy criterion 1 and break saving.

### Reproduction a local test can express
Yes. In `frontend/src/components/NoteForm.test.tsx`, mock `createNote` with a promise the test resolves by hand, type `Buy milk`, click "Save note" twice before resolving, and assert `createNote` was called once. On the current code (`frontend/src/components/NoteForm.tsx`, `handleSubmit` has no in-flight guard and the button is never disabled) the mock is called twice, so the test fails before the fix and passes after it. That is the test `sends one create request when Save note is clicked twice while the first save is in flight` below.

## Re-Plan Feedback
- Comment (tracker): none actionable. The task carries 72 comments (three pages of 25, 25 and 22, newest first, none with threaded replies). 70 are framework notices beginning `mayker-dev:` or `[mayker-dev]` from earlier delivery runs, read as precedent and not as spec. Their consistent precedent (client-side guard, button disabled while saving, re-enabled after success or failure, no server-side de-duplication) agrees with this plan. One of them (run deliver-20261127T160612Z) invited the human to correct the inferred criteria or to ask for server-side idempotency; no human comment ever did, so the client-side reading stands.
- Comment (tracker): "Pull request: https://github.com/bemayker/framework-improvement/pull/1247" → not acted on because it carries only a PR link and no requirement; it has the shape of an earlier run's PR notice in a different spelling, so it is treated as a bot notice, not a correction of scope.

## Plan Overview
A frontend-only defect fix in `NoteForm`. `handleSubmit` gains an in-flight guard: a `useRef<boolean>` set before `createNote` is awaited and cleared in a `finally`, so a second submit event arriving before the first save settles returns without a request. A matching `isSaving` state drives the native `disabled` attribute on the "Save note" button, which gives the person visible feedback and also stops a second click and implicit Enter submission once React has re-rendered. The ref is the authority (it is synchronous, so it holds even for two events in the same tick); the `disabled` attribute is the visible half. No backend, API contract, routing or `LandingPage` change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (modify: in-flight guard in `handleSubmit` via `useRef`, `isSaving` state, `disabled={isSaving}` on the submit button, a disabled button style); `frontend/src/components/NoteForm.test.tsx` (modify: four new component tests, see Testing Strategy). `LandingPage.tsx` is NOT modified: `onCreated` already appends exactly one note per successful save.
- Routes: none.
- State management: local component state. `isSavingRef = useRef(false)` checked and set synchronously at the top of the non-empty branch of `handleSubmit`; `const [isSaving, setIsSaving] = useState(false)` set alongside it for rendering; both cleared in a `finally` block after `createNote` settles. The empty and whitespace-only validation path is unchanged and never sets the guard.
- Design reference notes: AI freestyle. Disabled "Save note" while a save is in flight: keep the existing `buttonStyle` values and add `opacity 0.6` and `cursor not-allowed` when `isSaving`; label text stays "Save note".

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: POST (unchanged, existing contract from TEST-03)
- URL: /api/notes
- Request: unchanged, a JSON body with one string field `text`
- Response: unchanged, 201 with the stored note, for example `{"id": 7, "text": "Buy milk"}`
The fix changes how many times the client calls this contract, never its shape.

## Technology Selection
- In-flight guard: chose React's own `useRef` and `useState` (installed, rung 3) plus the native `disabled` attribute on the submit button (rung 2) over a debounce or throttle helper (for example lodash) and over a server-side idempotency key, because a time-based debounce drops legitimate fast second notes and guesses a window, while the ref releases exactly when the request settles; no new dependency.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright spec, a double click on "Save note" with the create response held back sends one POST and lists one note
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios for both criteria plus an edge case
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard in handleSubmit (useRef plus isSaving state, released in finally), Save note button disabled while saving
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test and the two settle-and-retry tests

No dependency is added or changed, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest and Testing Library, the existing pattern in the file): the reproduction (two clicks while a manually resolved save is pending give one call), click then Enter while pending gives one call, the button is disabled while pending, and after a rejected save a second click calls `createNote` again; after a resolved save the next note saves.
  - Directory: beside the component, `frontend/src/components/` (the existing frontend convention; the backend unit directory in CLAUDE.md does not apply to frontend code)
  - Naming: `NoteForm.test.tsx` (existing file)
- Integration tests: not warranted. No router, repository, model or migration changes; the backend contract is untouched.
  - Directory: backend/tests/integration/ (no file for this item)
- E2E tests: criterion 1 only, through the real UI and backend: hold the `POST /api/notes` response with `page.route` until two clicks have landed, then release it and assert one POST was sent and one list item carries the unique text.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: both criteria plus one edge case (failed save then retry).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A rapid double submit while the first save is in flight sends one create request and stores and lists one note | E2E | `stores one note when Save note is double-clicked while the save is in flight`, `sends one create request when Save note is clicked twice while the first save is in flight`, `sends one create request when Enter is pressed after a click while the first save is in flight` | — |
| 2 | Once the save settles, success or failure, the form accepts the next submit | Unit | `disables Save note while the save is in flight and re-enables it after a failure so the note can be retried`, `accepts the next note after a successful save` | verifying it needs no navigation: it is the form's own state after a mocked save resolves or rejects, which a component test drives deterministically and a browser test could only reach by forcing a backend failure |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Rapid double submit stores one note | On `/`, wait for the mount `GET /api/notes`, route `POST /api/notes` to hold its response, fill a unique text, double-click `note-submit`, release the route, assert one recorded POST and one `note-list-item-*` with the text | Given the landing page is open, When I type a note and double-click "Save note", Then the note appears once in the list and once after a reload |
| 2 | Form accepts the next submit after the save settles | covered at Unit, see Criterion coverage | Given the backend is stopped, When I save "Retry me" and the error shows, and the backend is started again and I click "Save note", Then "Retry me" appears once in the list |

## Manual verification plan
### Criterion 1: A rapid double submit while the first save is in flight sends one create request and stores and lists one note
Prerequisites: the stack is running (backend and database up, frontend at http://localhost:5183); browser DevTools open on the Network tab, filtered to `notes`, with throttling set to "Slow 3G" so the save stays in flight long enough to click twice.
1. Open http://localhost:5183/ → the "Task Notes" page shows the "New note" field and the "Save note" button, and the notes list below it.
2. Type `Double click check` in the "New note" field → the field shows the text.
3. Double-click "Save note" quickly → the button greys out (disabled, not-allowed cursor) right after the first click, and the Network tab shows exactly one `POST /api/notes` request.
4. Wait for the request to finish → `Double click check` appears exactly once in the notes list, the field is empty, and "Save note" is enabled again.
5. Reload the page → `Double click check` is still listed exactly once.
6. Type `Click then Enter check`, click "Save note" and press Enter immediately while the request is still pending → the Network tab shows one new `POST /api/notes`, and after it finishes `Click then Enter check` is listed once.

### Criterion 2: Once the save settles, success or failure, the form accepts the next submit
Prerequisites: as for criterion 1, throttling off; a terminal at the repository root to stop and start the backend.
1. Stop the backend service (leave the frontend running), then on http://localhost:5183/ type `Retry me` and click "Save note" → the message "The note could not be saved. Please try again." appears, the field still holds `Retry me`, and "Save note" is enabled again.
2. Start the backend service again and wait until it answers, then click "Save note" → one new `POST /api/notes` is sent, `Retry me` appears once in the list, the error message disappears and the field empties.
3. Type `Next note` and click "Save note" → `Next note` appears once in the list below `Retry me`.
4. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: its summary line reports no failed or errored test and the command exits 0.
