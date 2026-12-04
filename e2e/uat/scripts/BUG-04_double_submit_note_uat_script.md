# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites
- The stack is running: backend on its configured port, frontend at http://localhost:5183.
- Browser devtools Network panel is open with throttling set to "Slow 3G", so a save stays in flight long enough to click twice.
- Use the unique suffix `BUG-04` in note text so the notes are easy to find.

## Criterion 1: a second submit while the first save is in flight stores the note once

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the current note list | [ ] | [ ] |
| 1.2 | Type `Buy milk BUG-04` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" quickly | The Network panel shows exactly one `POST /api/notes` request, and the button greys out | [ ] | [ ] |
| 1.4 | Wait for the request to finish | `Buy milk BUG-04` appears once in the note list and the field is empty | [ ] | [ ] |
| 1.5 | Reload the page | `Buy milk BUG-04` is still listed exactly once | [ ] | [ ] |
| 1.6 | Type `Walk dog BUG-04`, click "Save note" once and press Enter immediately in the field | One `POST /api/notes` is sent and `Walk dog BUG-04` is listed once | [ ] | [ ] |
| 1.7 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 2: the button is disabled while saving and enabled again after success or failure

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open `http://localhost:5183/`, type `Call bank BUG-04` and click "Save note" | While the request is pending the button is greyed out (reduced opacity) and the cursor over it shows not-allowed; clicking it again does nothing | [ ] | [ ] |
| 2.2 | Wait for the request to finish | The note is listed, and "Save note" is back to full opacity and clickable | [ ] | [ ] |
| 2.3 | Stop the backend container (or set the Network panel to "Offline"), type `Offline note BUG-04` and click "Save note" | The message "The note could not be saved. Please try again." appears, the text stays in the field, and "Save note" is enabled again | [ ] | [ ] |
| 2.4 | Restore the backend or network and click "Save note" | The note saves and is listed once | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Second submit while saving stores the note once | 1.1 to 1.7 | | |
| 2. Button disabled while saving, enabled after success or failure | 2.1 to 2.4 | | |

Tester: ____________  Date: ____________  Overall result: [ ] Pass  [ ] Fail
