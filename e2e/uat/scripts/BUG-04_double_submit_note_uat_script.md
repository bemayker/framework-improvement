# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/BUG-04-double-submit-note` (or later, once merged, on `main`).
- A `.env` in the repository root (copy `.env.example`; the defaults are usable as-is).
- The stack running (`docker compose up --build`) with the frontend reachable at `http://localhost:5183/`.
- Browser DevTools open on the **Network** tab. Throttling is set to "Slow 3G" for criterion 1 so the save stays in flight long enough to submit twice, and to "No throttling" for criterion 2.
- Node dependencies installed in `frontend/` (`npm --prefix frontend install`) for the last step.

## Steps

### Criterion 1: a second submit while a save is in progress stores no second note

Throttling: "Slow 3G".

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:5183/` | The "Task Notes" landing page shows the "New note" field and the "Save note" button | [ ] Pass [ ] Fail |
| 2 | Type `Buy milk BUG-04` in the "New note" field | The text is shown in the field | [ ] Pass [ ] Fail |
| 3 | Click "Save note" twice in quick succession | After the first click the button turns faded and unclickable (disabled) until the save finishes | [ ] Pass [ ] Fail |
| 4 | Wait for the request to finish | The Network tab shows exactly one `POST /api/notes` request, the field is cleared, and `Buy milk BUG-04` appears once in the list | [ ] Pass [ ] Fail |
| 5 | Type `Read book BUG-04` in the field, then press Enter twice quickly | One `POST /api/notes` in the Network tab, and `Read book BUG-04` appears once | [ ] Pass [ ] Fail |
| 6 | Set throttling back to "No throttling" and reload the page | `Buy milk BUG-04` and `Read book BUG-04` each appear exactly once in the list | [ ] Pass [ ] Fail |

### Criterion 2: after the save finishes the form accepts the next submission

Throttling: "No throttling".

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Type `Walk dog BUG-04` in the "New note" field and click "Save note" once | The note appears in the list and the button is enabled again | [ ] Pass [ ] Fail |
| 8 | Type `Call mum BUG-04` and click "Save note" | `Call mum BUG-04` is added below `Walk dog BUG-04`; the second save was not blocked | [ ] Pass [ ] Fail |
| 9 | Stop the backend container (`docker compose stop backend`), type `Retry me BUG-04` and click "Save note" | The error "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again | [ ] Pass [ ] Fail |
| 10 | Start the backend again (`docker compose start backend`), then click "Save note" | The error disappears, the field clears, and `Retry me BUG-04` appears once in the list | [ ] Pass [ ] Fail |
| 11 | From the repository root, run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed test and the command exits 0 | [ ] Pass [ ] Fail |

## Acceptance criteria coverage

| Acceptance criterion | Verified by steps |
|---|---|
| 1. While a save is in progress, submitting again (second click or Enter) sends no second create request; one note is stored and listed once | 3, 4, 5, 6, 11 |
| 2. Once the save has finished, successfully or with an error, the form accepts the next submission | 7, 8, 9, 10, 11 |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
