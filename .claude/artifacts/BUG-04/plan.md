# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task 123k99cx47m has an empty description. The acceptance criteria below are derived from the title and recorded as an assumption, per `user_story_alignment.md` Section 2 step 3.)

Defect confirmed on main c5a5eb27: `frontend/src/components/NoteForm.tsx` `handleSubmit` has no in-flight guard and the "Save note" button is never disabled, so a double click (or a click followed by Enter) runs `createNote` twice before the first response returns, and the backend stores two rows.

## Acceptance Criteria
- [ ] 1. Submitting the note form twice in quick succession (a double click on "Save note", or a click followed by Enter) while the first save is still in flight sends one `POST /api/notes` and stores the note once.
- [ ] 2. The "Save note" button is disabled while a save is in flight.
- [ ] 3. The "Save note" button is enabled again once the save settles, on success and on failure; after a failure the typed text is kept so the user can retry.
- [ ] 4. A save started after the previous one has settled is sent normally, so two deliberate saves of the same text still store two notes (no server-side de-duplication).

## Re-Plan Feedback
Tracker comments read: 58, across three pages (25, 25, 8), all from the framework (`mayker-dev:` prefix, PR-opened notices of earlier autonomous runs). Human comments: 0, so no `Comment (tracker)` line applies and none overrides the derived criteria. No PR review comments (first plan in this run). No `[merged-since]` lines in the dispatch.

Assumptions recorded here instead of a question (the item has no description):
- Scope is the single note form in one tab: double click, or click then Enter. Two tabs submitting the same text are two deliberate saves and are not de-duplicated.
- Server-side idempotency or de-duplication is out of scope: two notes with the same text are legitimate (criterion 4 guards that). The fix is frontend only; no backend file changes.

## Plan Overview
Frontend-only fix in `NoteForm.tsx`: a synchronous in-flight guard (a `useRef` flag, checked first in `handleSubmit`, so two submit events dispatched before React re-renders cannot both pass) plus an `isSaving` state that sets `disabled` on the "Save note" button. Both reset in a `finally` block so success and failure both re-enable the form. Covered by new Vitest component tests in `NoteForm.test.tsx` (the reproduction) and one Playwright spec that double-clicks against the real stack and checks one note is stored.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` only.
  - Add `const isSavingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`.
  - In `handleSubmit`, immediately after `event.preventDefault()`: `if (isSavingRef.current) return;` (before validation, so an ignored submit neither sends a request nor changes the error message).
  - After the empty-text check passes: set `isSavingRef.current = true` and `setIsSaving(true)`; wrap the existing `try/catch` in `try { ... } finally { isSavingRef.current = false; setIsSaving(false); }`. Existing success and failure behaviour is unchanged (clear input and error on success, keep text and show `SAVE_FAILED_MESSAGE` on failure).
  - Button: `disabled={isSaving}`, and the style switches to a disabled variant while saving.
  - The ref is the guard and the state is the visible signal; the state alone is not enough because two click events in one task both run before the re-render that disables the button.
- Routes: none.
- State management: local component state plus one ref; no change to `LandingPage.tsx` or its `onCreated` wiring.
- Design reference notes: AI freestyle (Design Reference mode NONE). Disabled "Save note": the existing `buttonStyle` values unchanged (padding 0.5rem 1rem, font 1rem 600, color #ffffff, background #1a1a1a, radius 0.375rem) with `opacity: 0.6` and `cursor: "not-allowed"` while disabled. Label text stays "Save note".

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged, consumed as today through `frontend/src/api/notes.ts` `createNote(text)`:
- Method: POST
- URL: /api/notes
- Request: `{"text": "Buy milk"}`
- Response: 201, `{"id": 7, "text": "Buy milk"}`
The fix changes only how many times the form calls it.

## Technology Selection
- In-flight guard: chose React's built-in `useRef` and `useState` plus the native `disabled` attribute on the submit button over a debounce/throttle helper or a new dependency, because a boolean flag set before the first await covers the case exactly and `disabled` also blocks implicit Enter submission in the browser.
- No net-new module or dependency is introduced.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: Playwright spec, double-click "Save note" stores one note (criterion 1)
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight ref guard, `isSaving` state, `disabled` and disabled style on "Save note", reset in `finally`
- [A] frontend/src/components/NoteForm.test.tsx: reproduction and regression tests for criteria 1 to 4 (deferred `createNote` promise)

No dependency changes, so no lockfile. No change to project structure, run configuration, dependencies or test infrastructure, so neither README.md nor docs/DEVELOPMENT.md needs an edit.

## Testing Strategy
- Unit tests: Vitest + Testing Library component tests on `NoteForm`, with `createNote` mocked to return a deferred promise the test resolves or rejects, so "in flight" is deterministic. New tests:
  - `sends one save when the form is submitted twice while the first save is in flight` (two clicks on note-submit before resolving; `createNote` called once). This is the reproduction: it fails on main.
  - `ignores an Enter submit while a click-started save is in flight` (click, then `fireEvent.submit` on note-form; `createNote` called once).
  - `disables Save note while a save is in flight`
  - `re-enables Save note after the save succeeds`
  - `re-enables Save note and keeps the text after the save fails`
  - `sends a second save once the first has settled` (two saves of "Buy milk" with resolution in between; `createNote` called twice)
  - Directory: frontend/src/components/ (co-located, per `.claude/project-standards.md` Layout)
  - Naming: NoteForm.test.tsx (existing file)
- Integration tests: none warranted. No router, repository or migration changes; the backend correctly stores what it receives.
  - Directory: backend/tests/integration/ (unchanged)
- E2E tests: one spec for criterion 1 against the running stack: open `/`, wait for the mount `GET /api/notes`, record `POST /api/notes` requests, fill a unique text, `dblclick()` "Save note", wait for the 201, then assert exactly one POST was sent, exactly one list item carries the text, and after a reload still exactly one does. Reuses the request-matching approach of `e2e/tests/TEST-03_simple_note_form.spec.ts` (exact pathname and method), copied locally since `e2e/helpers/` holds no shared helper yet.
  - Directory: e2e/tests/
  - File: BUG-04_double_submit_note.spec.ts
- UAT scenarios: one scenario per criterion plus the edge case "click then Enter".
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | Two quick submits while the first save is in flight send one POST and store the note once | E2E | `stores one note when Save note is double-clicked`, `sends one save when the form is submitted twice while the first save is in flight`, `ignores an Enter submit while a click-started save is in flight` | — |
| 2 | "Save note" is disabled while a save is in flight | Unit | `disables Save note while a save is in flight` | verifying it needs no navigation: the disabled attribute during a pending save is component state, observed deterministically only with a held promise |
| 3 | "Save note" re-enables once the save settles, on success and failure, keeping the text on failure | Unit | `re-enables Save note after the save succeeds`, `re-enables Save note and keeps the text after the save fails` | verifying it needs no navigation: the failure path needs a controlled rejection, which a component test provides without breaking the backend |
| 4 | A save started after the previous one settled is sent normally | Unit | `sends a second save once the first has settled` | verifying it needs no navigation: it is the guard's reset rule, a call count on the mocked client |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Two quick submits store the note once | `dblclick()` on note-submit; one POST recorded; one list item before and after reload | Given the landing page, When I double-click Save note with "Buy milk", Then one "Buy milk" note is listed, also after reload |
| 2 | Save note disabled while saving | covered at Unit, see Criterion coverage | Given a slow save, When I click Save note, Then the button is disabled until the save finishes |
| 3 | Re-enabled after success or failure | covered at Unit, see Criterion coverage | Given the backend is stopped, When I save "Buy milk", Then the error shows, the text stays and Save note is enabled |
| 4 | Later save sent normally | covered at Unit, see Criterion coverage | Given "Buy milk" was saved, When I save "Buy milk" again, Then two "Buy milk" notes are listed |

## Manual verification plan
### Criterion 1: two quick submits store the note once
Prerequisites: backend, database and frontend running (`docker compose up`), frontend at http://localhost:5183, browser DevTools Network tab open and filtered on `notes`.
1. Navigate to `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the note list.
2. Type `Double click check 1` in the "New note" field → the text appears in the field.
3. Double-click "Save note" quickly → the field clears and exactly one "Double click check 1" item appears in the list; the Network tab shows one `POST /api/notes` with status 201.
4. Reload the page → the list still shows exactly one "Double click check 1" item.
5. Type `Enter check 1`, click "Save note" and press Enter immediately after → exactly one "Enter check 1" item appears, and the Network tab shows one new `POST /api/notes`.

### Criterion 2: "Save note" is disabled while a save is in flight
Prerequisites: as for Criterion 1, plus DevTools Network throttling set to "Slow 3G" so the save takes a few seconds.
1. On `http://localhost:5183/`, type `Slow save check` in "New note" → the text appears.
2. Click "Save note" → while the request is pending the button is greyed out (reduced opacity, not-allowed cursor) and clicking it again does nothing; the Network tab shows a single pending `POST /api/notes`.
3. Wait for the request to finish → one "Slow save check" item appears.

### Criterion 3: "Save note" re-enables after success and after failure
Prerequisites: as for Criterion 2.
1. Save `Success check` as in Criterion 2 → after the request finishes, "Save note" is back to full opacity and clickable.
2. Stop the backend container (`docker compose stop backend`), type `Failure check` and click "Save note" → the message "The note could not be saved. Please try again." appears, the field still holds `Failure check`, and "Save note" is enabled again.
3. Start the backend (`docker compose start backend`) and click "Save note" → one "Failure check" item appears and the error message disappears.

### Criterion 4: a later save is sent normally
Prerequisites: as for Criterion 1, throttling off.
1. On `http://localhost:5183/`, type `Same text check` and click "Save note" → one "Same text check" item appears.
2. Once the field has cleared, type `Same text check` again and click "Save note" → a second "Same text check" item appears; the Network tab shows two separate `POST /api/notes` requests, each 201.

Automated check: run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` and `npx playwright test e2e/tests/BUG-04_double_submit_note.spec.ts` → each run reports no failed or errored test on its summary line and exits 0.
