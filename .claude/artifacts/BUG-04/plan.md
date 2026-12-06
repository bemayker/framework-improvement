# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task has an empty description. The acceptance criteria below are derived from the title and recorded as an assumption under Re-Plan Feedback.)

## Acceptance Criteria
- [ ] Submitting the note form a second time (double-click on "Save note", or a click followed by Enter) while the first save is still in flight sends one `POST /api/notes` and stores the note once.
- [ ] The "Save note" button is disabled while a save is in flight.
- [ ] Once the save settles, success or failure, the "Save note" button is enabled again and the next submit is accepted (on failure the typed text and the error message stay, as today).

## Re-Plan Feedback
- Comment (tracker): 71 comments read over 3 pages (25, 25, 21), none with threaded replies. 69 are framework notes (`mayker-dev:` prefix, 68, and one `[mayker-dev] Pull request opened ...` variant) and are ignored per the dispatch. → Addressed by: not acted on, framework notes.
- Comment (tracker, newest, no framework prefix): "Pull request: https://github.com/bemayker/framework-improvement/pull/1247" → Addressed by: not acted on because it only links an earlier PR and states no requirement; none actionable.
- Assumption (empty description): the criteria are derived from the title. The fix is client-side in `NoteForm`, which is where the duplicate originates (a second submit while `createNote` is awaiting). Server-side de-duplication of identical text is not built, because two notes with the same text are legitimate and nothing asks for idempotency keys (`user_story_alignment.md` Section 3). Two tabs submitting at once are out of scope.
- Assumption (scheduling): plan base is 125ce040, which already includes BUG-01, TEST-09 and TEST-08. This plan touches none of their files and does not touch `LandingPage.tsx`, `AppFooter.tsx`, `version.ts`, `baseUrl.ts`, `notes.ts` or `LandingPage.test.tsx`, so it has no overlap with TEST-10.

## Plan Overview
Frontend-only defect fix in `frontend/src/components/NoteForm.tsx`. The submit handler gains an in-flight guard: a `useRef` flag set synchronously before `createNote` is awaited, so a second submit event fired before React re-renders is ignored, and an `isSaving` state that renders the button `disabled` until the save settles (reset in a `finally`). A failing-first regression test in `NoteForm.test.tsx` reproduces the double submit, and one Playwright spec reproduces it through the browser with the save held in flight.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight guard: `isSavingRef = useRef(false)` checked and set at the top of `handleSubmit` after the empty-text validation, `const [isSaving, setIsSaving] = useState(false)`, both reset in `finally`; `<button disabled={isSaving}>`; the disabled button style switches `cursor` to `not-allowed` and `opacity` to `0.6`). Validation of an empty note stays as it is and never sets the guard.
- Routes: none.
- State management: local component state plus one ref, no store.
- Design reference notes: AI freestyle

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
- Method: POST (existing, unchanged)
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201 `{"id": 7, "text": "Buy milk"}`. The fix only guarantees the form issues this request once per settled save.

## Technology Selection
- Re-entrancy guard: chose React's own `useRef` (installed dependency) over a debounce/throttle utility such as lodash, because a debounce delays or drops a legitimate later submit and a flag set before the await covers the exact window.
- Disabled button: chose the native `disabled` attribute on the existing `<button type="submit">` over a JS click-blocking overlay, because a disabled submit button already stops the browser from submitting through it.
- No new dependency is added.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser reproduction, double-click "Save note" while the POST is held in flight, assert one POST and one list item
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref plus `isSaving` state), `disabled` button and its disabled style
- [A] frontend/src/components/NoteForm.test.tsx: regression and state tests for the guard and the button

No dependency manifest changes, so no lockfile. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: `NoteForm` component tests (Vitest + Testing Library) with `createNote` mocked to a pending promise that the test resolves or rejects, covering the double submit, the disabled state and the re-enable after success and after failure.
  - Directory: frontend/src/components/ (co-located, per project-standards.md Naming)
  - Naming: NoteForm.test.tsx
- Integration tests: none warranted, no repository, model, migration or endpoint changes (the existing `POST /api/notes` integration tests are unchanged).
  - Directory: backend/tests/integration/
- E2E tests: the defect reproduction through the browser, with `page.route` holding the `POST /api/notes` response until both clicks have landed.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus one edge case (failed save re-enables the button).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends one POST and stores the note once | E2E | `stores a note once when Save note is double-clicked`, `sends one save request when the form is submitted twice before the first save settles` | — |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables the save button while a save is in flight` | verifying it needs no navigation: it is the component's render state while `createNote` is pending |
| 3 | After the save settles, success or failure, the button is enabled again and the next submit is accepted | Unit | `re-enables the save button after a successful save`, `re-enables the save button and keeps the text after a failed save` | verifying it needs no navigation: it is the component's state after the mocked promise resolves or rejects |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | One POST and one stored note on a double submit | Hold `POST /api/notes` with `page.route`, double-click `note-submit`, release, assert one recorded POST and one `note-list-item-*` with the text, then reload and assert still one | Given the landing page is open, When I type a note and click "Save note" twice quickly, Then the note appears once in the list, also after a reload |
| 2 | Button disabled while saving | covered at Unit, see Criterion coverage | Given a slow save, When I click "Save note", Then the button is greyed out and not clickable until the save finishes |
| 3 | Button re-enabled after success or failure | covered at Unit, see Criterion coverage | Given the backend is down, When I save a note, Then an error shows, my text stays, and "Save note" is clickable again |

## Manual verification plan
### Criterion 1: a second submit while the first save is in flight stores the note once
Prerequisites: the stack is running (backend on its configured port, frontend at `http://localhost:5183`), a Chromium-based browser with DevTools.
1. Open `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the note list.
2. Open DevTools, Network tab, set throttling to "Slow 3G" → the page stays as it is.
3. Type `BUG-04 double click check` in "New note" → the text appears in the field.
4. Double-click "Save note" quickly → the Network tab shows exactly one `POST /api/notes` request.
5. Wait for that request to finish, then set throttling back to "No throttling" → `BUG-04 double click check` appears once in the note list and the field is empty.
6. Reload the page → `BUG-04 double click check` is still listed exactly once.
7. Repeat steps 2 to 6 with the text `BUG-04 click then enter`, clicking "Save note" once and pressing Enter in the field straight after → one `POST /api/notes`, and the note is listed once.

### Criterion 2: "Save note" is disabled while a save is in flight
Prerequisites: as for Criterion 1, DevTools throttling set to "Slow 3G".
1. On `http://localhost:5183/`, type `BUG-04 disabled check` in "New note" → the text appears.
2. Click "Save note" once → while the `POST /api/notes` request is pending, the button is greyed out (reduced opacity), shows a not-allowed cursor on hover, and clicking it does nothing.
3. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 3: the button is enabled again after success or failure
Prerequisites: as for Criterion 1.
1. On `http://localhost:5183/`, type `BUG-04 success check` and click "Save note" → after the save, the note is listed, the field is empty and "Save note" is clickable at full opacity.
2. Stop the backend container (or in DevTools Network tab, enable "Offline") → the page stays open.
3. Type `BUG-04 failure check` and click "Save note" → the red message "The note could not be saved. Please try again." appears, the field still holds `BUG-04 failure check`, and "Save note" is clickable again.
4. Restart the backend (or disable "Offline") and click "Save note" → the note `BUG-04 failure check` is listed once and the error message disappears.

## Scope changes

- 2026-12-06 The three acceptance criteria were derived from the title because the tracker description is empty: one POST on a double submit, the button disabled while saving, and the button re-enabled after success or failure (frontend/src/components/NoteForm.tsx, frontend/src/components/NoteForm.test.tsx). Reason: the orchestrator's plan verdict flagged them as scope assumptions; server-side de-duplication is not built.
