# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp item has an empty description, no checklist and no dependencies in the tracker. The criteria below are derived from the title; see `## Re-Plan Feedback` for the assumption.)

## Acceptance Criteria
- [ ] 1. Clicking "Save note" twice in quick succession (a double click, or a click followed by Enter) while the first save is still in flight sends exactly one save request and stores the note once.
- [ ] 2. While a save is in flight, the "Save note" button is disabled.
- [ ] 3. Once the save settles, success or failure, the "Save note" button is enabled again and the next submit is accepted.

## Re-Plan Feedback
- Tracker comments read: 70 (3 pages: 25, 25, 20; every `reply_count` is 0, so no threaded replies exist). All 70 are mayker-dev bot run comments ("PR opened for BUG-04 ...", "pull request for BUG-04 ..."), none from a stakeholder, and none corrects or amends the scope or the criteria. Kept: 0. Several bot comments invite a correction ("If this item meant server-side idempotency, say so here"); no reply or later comment did, so the client-side scope stands.
- Assumption (ambiguity, recorded rather than blocking): the item has no description, so the three criteria above are derived from the title. "Twice quickly" is read as two submits from the same form while the first request is still in flight (double click, or click plus Enter). Out of scope: server-side de-duplication of identical note text (two notes with the same text are legitimate, and TEST-12 and later items own the notes router, service and repository), and submits from two browser tabs.

## Plan Overview
Root cause: `frontend/src/components/NoteForm.tsx` `handleSubmit` awaits `createNote` with no in-flight guard, and the submit button is never disabled, so a second submit event during the pending POST calls `createNote` again and the backend stores a second row. The fix is frontend-only and confined to `NoteForm.tsx`: track an in-flight flag, ignore a submit while it is set, disable the button while it is set, and clear it in a `finally` so both success and failure re-enable the form. No backend, API client or page-level change.

Concurrent-item note (TEST-10, footer shows the build commit): this plan does NOT touch `frontend/src/components/LandingPage.tsx`, `frontend/src/components/LandingPage.test.tsx`, `frontend/src/api/notes.ts` or `frontend/src/api/baseUrl.ts`. It shares no file with TEST-10: BUG-04 edits `NoteForm.tsx` and `NoteForm.test.tsx` only, plus its own new E2E and UAT files.

### Reproduction
- Repro class: local-automated (Vitest component test on this checkout, no backend or browser needed).
- Steps (from the item's title): render `NoteForm` with `createNote` mocked to return a promise that stays pending; type `Buy milk`; click `note-submit` twice before resolving the promise.
- Observed on `main` at ba249e9b: `createNote` is called twice (the second submit is not guarded), which is the "stored twice" defect at the client boundary.
- Expected after the fix: `createNote` is called exactly once.
- Command: `npm --prefix frontend test -- src/components/NoteForm.test.tsx` (before the fix the test `sends one save request when Save note is clicked twice while a save is in flight` fails; after it passes).
- A browser-level confirmation is the E2E spec in `### Criterion coverage` row 1, which holds the POST open with `page.route` so the double click lands deterministically inside the in-flight window.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` only. Add `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`, after `event.preventDefault()`, return immediately when `isSaving` is true; a `useRef` in-flight flag is used alongside (or instead of) state so two submit events dispatched in the same tick both see the guard before React re-renders. Set the flag before `await createNote(...)` (after the empty-note validation, so an empty submit never disables the button) and clear it in a `finally` block. Render the button with `disabled={isSaving}`.
- Routes: none.
- State management: local component state plus a ref in `NoteForm`; `LandingPage` and its `onCreated` wiring are unchanged.
- Design reference notes: AI freestyle (Design Reference mode NONE). The disabled button keeps the existing `buttonStyle` values and adds, only while disabled: `cursor: not-allowed`, `opacity: 0.6`. The label stays `Save note` (no spinner, no label change).

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Unchanged. `POST /api/notes` with body `{"text": "Buy milk"}` returns 201 with `{"id": 7, "text": "Buy milk"}`, called through the existing `createNote` in `frontend/src/api/notes.ts`. This fix changes how often the client calls it, not its shape.

## Technology Selection
- In-flight guard: chose React's built-in `useState` and `useRef` (already installed) plus the native `disabled` attribute of `<button>` over any request-dedup or form library, because the platform's disabled button already blocks clicks and Enter-submits, and the ref covers same-tick double events; no new dependency.
- Deterministic E2E delay: chose Playwright's built-in `page.route` (already installed) over a test-only backend delay endpoint, because it holds the POST open without changing application code.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser spec, a double click on Save note while the POST is held open sends one POST and lists the note once
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (state plus ref), `disabled={isSaving}` on the submit button, flag cleared in `finally`, disabled-only cursor and opacity
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test plus disabled-while-saving and re-enabled-after-success and after-failure tests

No dependency is added or changed, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure changes.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest plus Testing Library), held-promise double submit, button disabled state while pending, re-enabled after resolve and after reject.
  - Directory: `frontend/src/components/` (co-located, the existing frontend convention; `CLAUDE.md` Unit test directory names the backend one)
  - Naming: `NoteForm.test.tsx` (existing file)
- Integration tests: not warranted, no repository, model, migration or endpoint changes (backend untouched).
  - Directory: backend/tests/integration/
- E2E tests: criterion 1 only, double click on Save note with the POST held open by `page.route`, assert one POST and one list item for the note text.
  - Directory: e2e/tests/
  - File: e2e/tests/BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus one edge case (Enter pressed right after a click).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A double submit while a save is in flight sends one save request and stores the note once | E2E | `a double click on Save note stores the note once`, `sends one save request when Save note is clicked twice while a save is in flight` | — |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables Save note while a save is in flight` | verifying it needs no navigation: it is a rendered attribute of one component while its mocked save is pending, which a component test asserts deterministically and a browser could only observe in a timing-dependent window |
| 3 | "Save note" is enabled again after success or failure and the next submit is accepted | Unit | `re-enables Save note after the save succeeds`, `re-enables Save note and accepts the next submit after the save fails` | verifying it needs no navigation: it is component state after a mocked resolve or reject, and the failure path needs a forced error a component mock gives without a broken backend |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Double submit stores the note once | Route `POST /api/notes` through `page.route`, hold it, `dblclick` on `note-submit`, release, assert one recorded POST and one `note-list-item-*` with the unique text | Given the landing page is open, When I type a note and double-click Save note, Then the note appears once in the list |
| 2 | Save note disabled while saving | covered at Unit, see Criterion coverage | Given a save is in flight, When I look at Save note, Then it is disabled |
| 3 | Save note re-enabled after success or failure | covered at Unit, see Criterion coverage | Given a save has finished or failed, When I look at Save note, Then it is enabled and a new note can be saved |

## Manual verification plan
### Criterion 1: A double submit while a save is in flight sends one save request and stores the note once
Prerequisites: the app stack is running (frontend at http://localhost:5183, backend and database up); browser DevTools open on the Network tab, throttling set to "Slow 3G" so the save stays in flight long enough to click twice.
1. Navigate to `http://localhost:5183/` → the "Task Notes" landing page shows the "New note" field, the "Save note" button and the note list.
2. Type `Double click check 1` in the "New note" field → the text appears in the field.
3. Double-click "Save note" quickly → the Network tab shows exactly one `POST /api/notes` request.
4. Wait for the request to finish → `Double click check 1` appears once in the note list and the field is empty.
5. Reload the page → `Double click check 1` is still listed exactly once.

### Criterion 2: "Save note" is disabled while a save is in flight
Prerequisites: as for Criterion 1, Network throttling on "Slow 3G".
1. On `http://localhost:5183/`, type `Disabled check 2` in the "New note" field → the text appears.
2. Click "Save note" once → while the `POST /api/notes` is pending, the button appears faded with a not-allowed cursor, and clicking it or pressing Enter in the field does nothing.
3. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 3: "Save note" is enabled again after success or failure
Prerequisites: as for Criterion 1.
1. On `http://localhost:5183/`, type `Re-enable check 3a` and click "Save note" → once the request finishes, the note is listed and the button is full-opacity and clickable again.
2. In DevTools Network, set throttling to "Offline", type `Re-enable check 3b` and click "Save note" → the message "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again.
3. Set throttling back to "No throttling" and click "Save note" → `Re-enable check 3b` is saved and appears once in the list.
4. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.
