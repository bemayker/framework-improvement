# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites

- The stack is running: backend and database up, frontend served at `http://localhost:5183`.
- Browser dev tools open on the **Network** tab, filtered to `notes`.
- For Criterion 1, network throttling set to "Slow 3G" so the save stays in flight long enough to click twice. For Criterion 2, throttling off.
- For Criterion 2, a terminal at the repository root to stop and start the backend service.

## Steps

### Criterion 1: A rapid double submit while the first save is in flight sends one create request and stores and lists one note

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the notes list below it | [ ] Pass [ ] Fail |
| 2 | Type `Double click check` in the "New note" field | The field shows the text | [ ] Pass [ ] Fail |
| 3 | Double-click "Save note" quickly | The button greys out (disabled, not-allowed cursor) right after the first click, and the Network tab shows exactly one `POST /api/notes` request | [ ] Pass [ ] Fail |
| 4 | Wait for the request to finish | `Double click check` appears exactly once in the notes list, the field is empty, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 5 | Reload the page | `Double click check` is still listed exactly once | [ ] Pass [ ] Fail |
| 6 | Type `Click then Enter check`, click "Save note" and press Enter immediately while the request is still pending | The Network tab shows one new `POST /api/notes`, and after it finishes `Click then Enter check` is listed once | [ ] Pass [ ] Fail |

### Criterion 2: Once the save settles, success or failure, the form accepts the next submit

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Turn throttling off. Stop the backend service (leave the frontend running), then on `http://localhost:5183/` type `Retry me` and click "Save note" | The message "The note could not be saved. Please try again." appears, the field still holds `Retry me`, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 8 | Start the backend service again, wait until it answers, then click "Save note" | One new `POST /api/notes` is sent, `Retry me` appears once in the list, the error message disappears and the field empties | [ ] Pass [ ] Fail |
| 9 | Type `Next note` and click "Save note" | `Next note` appears once in the list below `Retry me` | [ ] Pass [ ] Fail |
| 10 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

## Acceptance criteria coverage

| Acceptance criterion | Verified by steps |
|---|---|
| A rapid double submit while the first save is in flight sends one create request and stores and lists one note | 3, 4, 5, 6 |
| Once the save settles, success or failure, the form accepts the next submit | 4, 7, 8, 9, 10 |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
