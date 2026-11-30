# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites

- The app stack is running (backend on its configured port, frontend at http://localhost:5183) and the database is reachable.
- Repository checked out locally, on branch `feature/BUG-04-double-submit-note` (or, once merged, on `main`).
- Chrome with DevTools open on the Network tab, throttling set to "Slow 3G" so a save stays in flight long enough to act twice (criteria 1 and 2; criterion 3 may run unthrottled).
- A terminal at the repository root with `npm` installed (criterion 1, step 6).

## Steps

### Criterion 1: A second submit while the first save is in flight sends exactly one create request

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open http://localhost:5183/ | The "Task Notes" page shows the "New note" field, the "Save note" button and the current note list | [ ] Pass [ ] Fail |
| 2 | Type `Double click check 1` in the "New note" field | The text shows in the field | [ ] Pass [ ] Fail |
| 3 | Double-click "Save note" quickly | The Network tab shows exactly one `POST /api/notes` request; after it completes, `Double click check 1` appears once in the list and the field is empty | [ ] Pass [ ] Fail |
| 4 | Type `Click then Enter check 1` in the field, click "Save note", and press Enter in the field immediately afterwards | The Network tab shows one new `POST /api/notes`; `Click then Enter check 1` appears once in the list | [ ] Pass [ ] Fail |
| 5 | Reload the page | `Double click check 1` and `Click then Enter check 1` each appear exactly once in the list | [ ] Pass [ ] Fail |
| 6 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] Pass [ ] Fail |

### Criterion 2: "Save note" is disabled while a save is in flight

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Open http://localhost:5183/ with "Slow 3G" throttling on | The "Save note" button shows at full opacity with a pointer cursor | [ ] Pass [ ] Fail |
| 8 | Type `Disabled state check` in the field and click "Save note" once | While the `POST /api/notes` is pending in the Network tab, the button appears faded (opacity 0.6), the cursor over it is "not-allowed", and clicking it again does nothing (no second request) | [ ] Pass [ ] Fail |
| 9 | Wait for the request to complete | `Disabled state check` appears once in the list | [ ] Pass [ ] Fail |

### Criterion 3: After the save settles, success or failure, "Save note" is enabled again

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | After step 9, look at "Save note" | It is back at full opacity with a pointer cursor | [ ] Pass [ ] Fail |
| 11 | Type `After success check` and click "Save note" | One `POST /api/notes`, and `After success check` appears in the list | [ ] Pass [ ] Fail |
| 12 | In DevTools set the network to "Offline", type `After failure check`, and click "Save note" | The red message "The note could not be saved. Please try again." appears, the field still holds `After failure check`, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 13 | Set the network back to "No throttling" and click "Save note" | `After failure check` appears once in the list and the error message disappears | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
