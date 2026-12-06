# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites
- The app stack is running: frontend at http://localhost:5183, backend and database up.
- Chrome DevTools open on the Network tab, throttling set to "Slow 3G" so a save stays in flight for a few seconds (unless a step says otherwise).
- The note form is identified by `note-form`, the field by `note-input`, the button by `note-submit`, the error message by `note-form-error`.

## Criterion 1: A second submit while a save is in flight sends no second POST

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to http://localhost:5183/ | The "Task Notes" page shows the "New note" field, the "Save note" button and the note list | [ ] | [ ] |
| 1.2 | Enter `BUG-04 double click` in the "New note" field | The text is shown in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" quickly | The Network tab shows exactly one `POST /api/notes` request | [ ] | [ ] |
| 1.4 | Wait for the request to finish | `BUG-04 double click` appears exactly once in the note list and the field is empty | [ ] | [ ] |
| 1.5 | Enter `BUG-04 click then enter`, click "Save note" and press Enter immediately while the field still has focus | Exactly one `POST /api/notes` in the Network tab, and the note appears once in the list | [ ] | [ ] |
| 1.6 | Reload the page | Each of the two notes is still listed exactly once | [ ] | [ ] |

## Criterion 2: "Save note" is disabled while a save is in flight

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Navigate to http://localhost:5183/ | The "Save note" button is enabled (pointer cursor on hover) | [ ] | [ ] |
| 2.2 | Enter `BUG-04 disabled check` and click "Save note" once | While the `POST /api/notes` is pending, the button is dimmed and shows a not-allowed cursor on hover; clicking it again does nothing and adds no request in the Network tab | [ ] | [ ] |

## Criterion 3: After the save settles the button is enabled and the next submit is sent

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Navigate to http://localhost:5183/, enter `BUG-04 first`, click "Save note" and wait for the request to finish | The note is listed, the field is empty, and the button is enabled again (full opacity, pointer cursor) | [ ] | [ ] |
| 3.2 | Enter `BUG-04 second` and click "Save note" | A new `POST /api/notes` is sent and `BUG-04 second` appears once in the list | [ ] | [ ] |
| 3.3 | In the Network tab switch throttling to "Offline", enter `BUG-04 offline` and click "Save note" | The message "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again | [ ] | [ ] |
| 3.4 | Switch throttling back to "No throttling" and click "Save note" | The request is sent, `BUG-04 offline` appears once in the list and the error message disappears | [ ] | [ ] |
| 3.5 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Second submit sends no second POST | 1.1 to 1.6 | | |
| 2. Button disabled while in flight | 2.1 to 2.2 | | |
| 3. Button enabled again, next submit sent | 3.1 to 3.5 | | |

Overall result: [ ] PASS  [ ] FAIL

Tester: ____________  Date: ____________
