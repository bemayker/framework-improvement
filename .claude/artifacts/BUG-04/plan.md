# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> Saving a note twice quickly stores it twice
>
> (The tracker description of ClickUp task 123k99cx47m is empty; the title above is the whole item text. There is no `docs/diagnose/BUG-04.md` and no `docs/issues/BUG-04.md`. The acceptance criteria below are derived from the title and recorded as a scope assumption under `## Scope changes`.)

## Acceptance Criteria
- [ ] 1. Submitting the note form a second time while the first save of that note is still in flight (a second click on "Save note", or Enter in the field) sends no second create request: one `POST /api/notes` is made and the note appears once in the list.
- [ ] 2. While a save is in flight the "Save note" button is disabled, and it is enabled again once that save settles, after a success and after a failure, so a failed save can be retried and a new note can be saved afterwards.

## Re-Plan Feedback
- Comment (tracker): 50 newest comments read by the dispatching session, all framework "PR opened" notes from earlier runs; none is a stakeholder correction. Those notes say earlier runs scoped the fix client-side (ignore a second submit while a save is in flight, disable "Save note" until it settles, no server-side dedupe). → Addressed by: not acted on as a requirement, treated as history only. This plan reaches the same client-side scope independently, for the reasons under `## Scope changes`.
- Merged since the last plan: n/a (fresh plan, branched from current main 8b35839974a616ce94c796aae49e1ab7d359284e, which already includes BUG-01 and TEST-09; neither touches the frontend).

## Plan Overview
The defect is in `frontend/src/components/NoteForm.tsx`: `handleSubmit` awaits `createNote` with no in-flight guard, and the submit button is never disabled, so a second submit during the round trip sends a second `POST /api/notes` and the backend stores a second row (the backend correctly stores every request it receives).

The fix is frontend-only and local to `NoteForm`:
- a `useRef<boolean>` in-flight guard checked and set synchronously at the top of `handleSubmit` (after the empty-note check), released in a `finally`. A ref, not state, because two submit events can arrive before React re-renders with new state; the ref closes the window deterministically for both the click and the Enter path.
- an `isSaving` state that mirrors the guard for rendering: `disabled={isSaving}` on the `note-submit` button plus a disabled style. The label stays "Save note".
- existing behaviour is unchanged: empty and whitespace-only notes still show the validation message with no request, a failed save still shows the error and keeps the text, a success still clears the field and calls `onCreated` once.

No backend, API, `LandingPage` or footer change.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (in-flight ref guard in `handleSubmit`, `isSaving` state, `disabled` on the submit button, disabled button style); `frontend/src/components/NoteForm.test.tsx` (reproduction and criterion tests through the form's own submit path, with `createNote` mocked to a deferred promise so the in-flight window is held open deterministically).
- Routes: none.
- State management: component-local. `const savingRef = useRef(false)` as the guard; `const [isSaving, setIsSaving] = useState(false)` for rendering. Set both before `await createNote(...)`, clear both in `finally`. The parent `LandingPage` and its `onCreated` callback are unchanged.
- Design reference notes: AI freestyle. Disabled "Save note" button: keep the existing `buttonStyle` values and add `opacity: 0.6` and `cursor: "not-allowed"` while `isSaving`; no label change, no spinner.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
No change. The form keeps calling the existing endpoint through `createNote` in `frontend/src/api/notes.ts`:
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: `{"id": 7, "text": "Buy milk"}`

The fix changes how many times the form calls it per submit gesture (once), not its shape.

## Technology Selection
- In-flight guard: chose React's own `useRef` and `useState` (installed dependency `react`) plus the native `disabled` attribute of the `<button type="submit">`, over a debounce or throttle helper (no such dependency installed, and a timer-based debounce would still double-save on a response slower than its interval) and over a server-side idempotency key (needs an API contract change and a schema column for a defect fully explained by the client). No new dependency.
- Tests: the installed `vitest` and `@testing-library/react`; no new test dependency.

## File Manifest
<!-- Files TEST-08 (PR #1170) also edits: frontend/src/api/notes.ts, frontend/src/components/LandingPage.test.tsx, frontend/src/components/AppFooter.tsx. BUG-04 touches NONE of them, nor LandingPage.tsx. -->
### New files
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios for the two criteria plus one edge case (a failed save re-enables the button and the retry stores the note once)
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/BUG-04/uat_script.md: the copy of the manual UAT script build-feature writes

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight ref guard in `handleSubmit`, `isSaving` state, `disabled` and disabled style on the `note-submit` button
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test and criterion tests through the form's submit path with a deferred `createNote` mock

Concurrent work, stated plainly: of the files TEST-08 (PR #1170) edits, BUG-04 touches none: not `frontend/src/api/notes.ts`, not `frontend/src/components/LandingPage.test.tsx`, not `frontend/src/components/AppFooter.tsx`. BUG-04 also does not touch `frontend/src/components/LandingPage.tsx`, which the map row flagged as plausible. Its only source and test files are `NoteForm.tsx` and `NoteForm.test.tsx`, which neither TEST-08 nor TEST-10 lists.

No dependency is added or changed, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: component tests of `NoteForm` in Vitest with React Testing Library, `createNote` mocked (as the existing file already does). A deferred promise (`new Promise` whose `resolve` and `reject` the test holds) keeps the save in flight while the test submits again and inspects the button, then settles it.
  - Directory: `frontend/src/components/` (co-located, per `.claude/project-standards.md` Layout and Naming; the `backend/tests/unit/` directory in `CLAUDE.md` is the backend's)
  - Naming: `NoteForm.test.tsx` beside `NoteForm.tsx`
  - Cases: second submit by click while in flight sends one request; second submit by form submit (the Enter path) while in flight sends one request; `onCreated` is called once; button disabled while in flight and enabled after success; button enabled after a failure and a retry sends exactly one more request. The six existing tests stay green unchanged.
- Integration tests: not warranted. No repository, model, migration or endpoint changes (`testing_standards.md` Section 6, questions two and three answer no); the backend storing every request it receives is the correct behaviour and is already covered by TEST-03's integration tests.
  - Directory: `backend/tests/integration/` (unchanged)
- E2E tests: not warranted for either criterion (see `### Criterion coverage`). A browser double-click against a local backend that answers in a few milliseconds does not reliably land the second click inside the in-flight window, so a spec would either pass on the unfixed code or need network interception to stall the request, which is the component test's deferred promise with a slower runner. The existing `e2e/tests/TEST-03_simple_note_form.spec.ts` keeps covering the single-save path end to end.
  - Directory: `e2e/tests/` (no new spec)
  - File: none
- UAT scenarios: the two criteria plus the failed-save retry edge case.
  - Directory: `e2e/uat/scenarios/`

Reproduction:
- Repro: local-automated: `npm --prefix frontend test -- src/components/NoteForm.test.tsx` with the new test `sends one save request when the form is submitted twice while saving` written first, which fails on the unfixed `NoteForm` (two `createNote` calls) and passes on the fix (source: item)

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends no second create request; the note is stored and listed once | Unit | `sends one save request when the form is submitted twice while saving`, `ignores a second form submit (Enter) while a save is in flight` | the defect is the form's submit handler; a component test drives the same submit path and holds the request in flight with a deferred mock, which a real browser against a fast local backend cannot do reliably |
| 2 | "Save note" is disabled while a save is in flight and enabled again after success and after failure | Unit | `disables Save note while a save is in flight and re-enables it after success`, `re-enables Save note after a failed save and retries with one request` | the disabled attribute is component state observable in the rendered DOM; asserting it mid-flight needs the same held-open request as criterion 1, not navigation |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | A second submit while the first save is in flight sends no second create request | covered at Unit, see Criterion coverage | Given the landing page with a slow network, When I type "Buy milk" and click "Save note" twice quickly, Then one POST /api/notes is sent and "Buy milk" appears once in the list |
| 2 | "Save note" disabled while in flight, enabled after success and failure | covered at Unit, see Criterion coverage | Given a save in flight, Then "Save note" is disabled; When the save succeeds or fails, Then "Save note" is enabled again |

## Manual verification plan
### Criterion 1: a second submit while the first save is in flight sends no second create request
Prerequisites: the stack is running (backend on http://localhost:8010, frontend on http://localhost:5183), using a browser with developer tools (Chrome shown here).
1. Open http://localhost:5183 → the "Task Notes" title, the "New note" field and the "Save note" button are shown, with any existing notes listed below.
2. Open developer tools, select the Network tab, set throttling to "Slow 3G" and type `notes` in the filter box → the request list is empty or shows only the earlier GET to /api/notes.
3. Type `Buy milk twice-check` in the "New note" field → the text appears in the field.
4. Double-click "Save note" quickly → after the throttled delay exactly one POST request to /api/notes appears in the Network tab, the field clears, and `Buy milk twice-check` appears once in the list.
5. Reload the page with throttling still on → after loading, `Buy milk twice-check` appears exactly once in the list (the backend stored one row).
6. Type `Enter twice-check` in the field, press Enter, and press Enter again immediately → one POST request to /api/notes appears, and `Enter twice-check` appears once in the list, also after a reload.
7. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 2: "Save note" is disabled while a save is in flight and enabled again after success and after failure
Prerequisites: as for Criterion 1, with Network throttling set to "Slow 3G".
1. On http://localhost:5183 type `Disable check` in the "New note" field and click "Save note" once → the button turns faded with a not-allowed cursor and does not respond to further clicks while the request is pending in the Network tab.
2. Wait for the request to finish → `Disable check` appears in the list, the field is empty, and "Save note" is back to its normal look and clickable.
3. Set Network throttling to "Offline", type `Offline check` in the field and click "Save note" → the button is disabled briefly, then the message "The note could not be saved. Please try again." appears, the field still holds `Offline check`, and "Save note" is clickable again.
4. Set throttling back to "No throttling" and click "Save note" → one POST request to /api/notes appears, the error message disappears, and `Offline check` appears once in the list.

## Scope changes

- 2026-12-05 Acceptance criteria derived from the title alone, because the tracker description is empty: a second submit while a save is in flight is ignored and "Save note" is disabled until the save settles, fixed client-side in frontend/src/components/NoteForm.tsx and frontend/src/components/NoteForm.test.tsx only, with no server-side dedupe and no backend file touched. Reason: the duplicate comes from the form sending two requests, a server-side dedupe or idempotency key would need an API contract and schema change the item does not ask for, and a content-based dedupe would wrongly refuse a user who deliberately saves the same text twice later.
