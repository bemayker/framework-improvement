# UAT Script: BUG-04 Saving a note twice quickly stores it twice

The tracker description was empty, so the three criteria were derived from the title (recorded in the plan).

## Criterion 1: A second submit while the first save is in flight stores the note once

Prerequisites: the stack is running (backend on its configured port, frontend at `http://localhost:5183`), a Chromium-based browser with DevTools.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the note list | [ ] | [ ] |
| 1.2 | Open DevTools, Network tab, set throttling to "Slow 3G" | The page stays as it is | [ ] | [ ] |
| 1.3 | Type `BUG-04 double click check` in "New note" | The text appears in the field | [ ] | [ ] |
| 1.4 | Double-click "Save note" quickly | The Network tab shows exactly one `POST /api/notes` request | [ ] | [ ] |
| 1.5 | Wait for that request to finish, then set throttling back to "No throttling" | `BUG-04 double click check` appears once in the note list and the field is empty | [ ] | [ ] |
| 1.6 | Reload the page | `BUG-04 double click check` is still listed exactly once | [ ] | [ ] |
| 1.7 | Repeat steps 1.2 to 1.6 with the text `BUG-04 click then enter`, clicking "Save note" once and pressing Enter in the field straight after | One `POST /api/notes`, and the note is listed once | [ ] | [ ] |

## Criterion 2: "Save note" is disabled while a save is in flight

Prerequisites: as for Criterion 1, DevTools throttling set to "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | On `http://localhost:5183/`, type `BUG-04 disabled check` in "New note" | The text appears | [ ] | [ ] |
| 2.2 | Click "Save note" once | While the `POST /api/notes` request is pending, the button is greyed out (reduced opacity), shows a not-allowed cursor on hover, and clicking it does nothing | [ ] | [ ] |
| 2.3 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 3: The button is enabled again after success or failure

Prerequisites: as for Criterion 1.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | On `http://localhost:5183/`, type `BUG-04 success check` and click "Save note" | After the save, the note is listed, the field is empty and "Save note" is clickable at full opacity | [ ] | [ ] |
| 3.2 | Stop the backend container (or in the DevTools Network tab, enable "Offline") | The page stays open | [ ] | [ ] |
| 3.3 | Type `BUG-04 failure check` and click "Save note" | The red message "The note could not be saved. Please try again." appears, the field still holds `BUG-04 failure check`, and "Save note" is clickable again | [ ] | [ ] |
| 3.4 | Restart the backend (or disable "Offline") and click "Save note" | The note `BUG-04 failure check` is listed once and the error message disappears | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. A second submit while saving stores the note once | 1.1 to 1.7 | [ ] Pass [ ] Fail |
| 2. "Save note" is disabled while saving | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. The button is enabled again after success or failure | 3.1 to 3.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
