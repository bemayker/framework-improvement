# Implementation Plan, BUG-04: Saving a note twice quickly stores it twice

## Feature
> BUG-04: Saving a note twice quickly stores it twice
>
> (The ClickUp task has an empty description. The acceptance criteria below are derived from the title; see `## Re-Plan Feedback`.)

## Acceptance Criteria
- [ ] 1. Submitting the note form a second time while the first save is still in flight (a double click on "Save note", or a click followed by Enter) sends exactly one `POST /api/notes`, so the note is stored and listed once.
- [ ] 2. The "Save note" button is disabled while a save is in flight and is enabled again once that save settles, whether it succeeded or failed.

## Re-Plan Feedback
- Tracker comments: all 63 comments on the item (three pages, 25 + 25 + 13, every one with reply_count 0) are `mayker-dev:` bot notes from earlier runs announcing PRs. None is human-authored, so none is actionable and none overrides the description. → Addressed by: nothing to act on; recorded so the absence is visible.
- Scope assumption (empty description): the criteria are derived from the title. "Twice quickly" is read as a repeated submit of one form while its first save is in flight (double click, or click then Enter). → Addressed by: criteria 1 and 2, a client-side in-flight guard in `NoteForm`.
- Scope assumption (no server-side de-duplication): two notes with identical text submitted deliberately, one after the other, are legitimate, so the backend gets no uniqueness constraint or idempotency key. Two browser tabs submitting at once are out of scope as well. → Addressed by: Backend Plan says no backend changes; if server-side idempotency was meant, it becomes a follow-up item.
- Context: the fix merged earlier as #1143 (a574317d) was reverted by the sandbox reset 9c18fc97, and `frontend/src/components/NoteForm.tsx` on main at 811dcfcd carries no in-flight guard, so the defect is present and the plan is written against the current file.

## Plan Overview
Frontend-only defect fix in `frontend/src/components/NoteForm.tsx`. `handleSubmit` awaits `createNote` with nothing stopping a second submit event from starting a second request before the first one resolves. The fix adds an in-flight guard:

- a `useRef<boolean>` flag, checked and set synchronously at the top of `handleSubmit`, after validation and before `createNote`, so two submit events dispatched in the same tick cannot both pass (React state alone is not enough there, because a state update has not re-rendered yet when the second event fires);
- an `isSaving` state that mirrors the flag for rendering, driving `disabled` on the "Save note" button, and a disabled visual style;
- both reset in a `finally` block, so success and failure both re-enable the form.

`LandingPage.tsx`, the API client, and the backend are unchanged. A reproduction test is added to `NoteForm.test.tsx` first. It fails on the current tree and passes after the fix.

### Reproduction proposal
- Class: `local-automated` (/fix Section R1).
- Test: `NoteForm.test.tsx` → `sends one save request when the form is submitted twice while saving`. It holds `createNote` on an unresolved promise, clicks "Save note" twice, and asserts `createNote` was called once.
- Command, run from the worktree root: `npm --prefix frontend test -- src/components/NoteForm.test.tsx`
- Expected: before the fix, the run fails on that test (`createNote` called 2 times). After the fix, the run passes: its summary line reports no failed test and the command exits 0.

## Frontend Plan
- Components to create/modify: `frontend/src/components/NoteForm.tsx` (modify). Add `useRef` to the react import. Add `const isSavingRef = useRef(false)` and `const [isSaving, setIsSaving] = useState(false)`. In `handleSubmit`, keep `event.preventDefault()` and the empty-note validation unchanged and in place. Then `if (isSavingRef.current) return;`, set `isSavingRef.current = true` and `setIsSaving(true)`, run the existing try/catch around `createNote`, and add `finally { isSavingRef.current = false; setIsSaving(false); }`. Render `disabled={isSaving}` on the `note-submit` button, plus `aria-busy={isSaving}` on the form. The button style becomes the existing `buttonStyle` merged with a disabled override while `isSaving` is true. The label stays "Save note", and the input stays editable.
- Routes: none.
- State management: local component state plus one ref; no context, no store.
- Design reference notes: AI freestyle (Design Reference mode NONE). The disabled button keeps the existing `buttonStyle` values and overrides `opacity: 0.6` and `cursor: "not-allowed"`; nothing else changes.

## Backend Plan
No backend changes required.

## API Integration Plan
No external API integration.

## API Contract
Unchanged, consumed as is: `POST /api/notes`, request `{"text": "Buy milk"}`, response 201 `{"id": 7, "text": "Buy milk"}`. The fix changes how many times the client calls it per user action, not its shape.

## Technology Selection
- In-flight submit guard: chose React's own `useRef` plus `useState` (already installed) over a debounce or throttle helper library, because a synchronous ref flag covers the same-tick double submit exactly and needs no new dependency.
- Disabled button: chose the native `disabled` attribute on the existing `<button type="submit">` over a custom click-blocking overlay or a JS-only lock, because a disabled submit button also blocks implicit submission by Enter in the browser and is announced by assistive technology.
- No new dependency is added; frontend `package.json` and `package-lock.json` are untouched.

## File Manifest
### New files
- [D] e2e/tests/BUG-04_double_submit_note.spec.ts: browser spec. With `POST /api/notes` held by `page.route` until released, double-clicking "Save note" issues one POST, the button is disabled while held, and after release exactly one list item carries the text.
- [G] e2e/uat/scenarios/BUG-04_double_submit_note.feature: Gherkin scenarios, one per criterion plus one edge case (save fails, then the button is enabled again).
- [G] e2e/uat/scripts/BUG-04_double_submit_note_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/BUG-04/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3).

### Modified files
- [A] frontend/src/components/NoteForm.tsx: in-flight guard (ref plus `isSaving` state, reset in `finally`), `disabled` and disabled style on the submit button, `aria-busy` on the form.
- [A] frontend/src/components/NoteForm.test.tsx: reproduction test and the disabled-state tests named in `### Criterion coverage`.

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure. `frontend/src/components/LandingPage.tsx` and `LandingPage.test.tsx` are deliberately not touched.

## Testing Strategy
- Unit tests: `NoteForm` component behaviour with `createNote` mocked (Vitest plus Testing Library, the existing file's pattern), covering the in-flight guard and the button's disabled state on success and on failure.
  - Directory: beside the component, `frontend/src/components/` (frontend convention in `.claude/project-standards.md`; the `backend/tests/unit/` directory in CLAUDE.md is the backend's)
  - Naming: `NoteForm.test.tsx` (existing file)
- Integration tests: not warranted. No repository, model, migration or endpoint changes (tier choice in `testing_standards.md`); the backend is untouched.
  - Directory: backend/tests/integration/ (unused by this item)
- E2E tests: criterion 1, a real-browser double click against a held `POST /api/notes`, asserting one POST and one list item.
  - Directory: e2e/tests/
  - File: e2e/tests/BUG-04_double_submit_note.spec.ts
- UAT scenarios: one per criterion plus the save-failure edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | A second submit while the first save is in flight sends one POST, so the note is stored and listed once | E2E | `stores a double-clicked note once`, `sends one save request when the form is submitted twice while saving` | — |
| 2 | "Save note" is disabled while a save is in flight and enabled again after success or failure | Unit | `disables the save button while a save is in flight and re-enables it after success`, `re-enables the save button after a failed save` | verifying it needs no navigation: it is the component's rendered `disabled` attribute across a mocked promise's resolve and reject, which a component test observes exactly |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | Second submit while saving sends one POST; note stored once | `page.route` holds `POST /api/notes`; fill a unique text, `dblclick` "Save note", assert one recorded POST, release, assert `note-list-item-*` with the text has count 1 | Given the note form, When I double-click "Save note" with text "Buy milk", Then exactly one "Buy milk" appears in the list |
| 2 | Button disabled while saving, enabled after success or failure | covered at Unit, see Criterion coverage | Given a slow save, When I click "Save note", Then the button is disabled until the save finishes, and enabled again after it succeeds or fails |

## Manual verification plan
### Criterion 1: a second submit while the first save is in flight stores the note once
Prerequisites: the stack is running (backend on its configured port, frontend at http://localhost:5183), and the browser devtools Network panel is open with throttling set to "Slow 3G" so the save stays in flight long enough to click twice.
1. Open `http://localhost:5183/` → the "Task Notes" page shows the "New note" field, the "Save note" button and the current note list.
2. Type `Buy milk BUG-04` in the "New note" field → the text appears in the field.
3. Double-click "Save note" quickly → the Network panel shows exactly one `POST /api/notes` request, and the button greys out.
4. Wait for the request to finish → `Buy milk BUG-04` appears once in the note list and the field is empty.
5. Reload the page → `Buy milk BUG-04` is still listed exactly once.
6. Type `Walk dog BUG-04`, click "Save note" once and press Enter immediately in the field → one `POST /api/notes` is sent and `Walk dog BUG-04` is listed once.
7. Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root → the run passes: its summary line reports no failed test and the command exits 0.

### Criterion 2: the button is disabled while saving and enabled again after success or failure
Prerequisites: as for Criterion 1, with "Slow 3G" throttling on.
1. Open `http://localhost:5183/`, type `Call bank BUG-04` and click "Save note" → while the request is pending the button is greyed out (reduced opacity) and the cursor over it shows not-allowed; clicking it again does nothing.
2. Wait for the request to finish → the note is listed, and "Save note" is back to full opacity and clickable.
3. Stop the backend container (or set the Network panel to "Offline"), type `Offline note BUG-04` and click "Save note" → the message "The note could not be saved. Please try again." appears, the text stays in the field, and "Save note" is enabled again.
4. Restore the backend or network and click "Save note" → the note saves and is listed once.
