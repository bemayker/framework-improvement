# UAT Script: BUG-04 Saving a note twice quickly stores it twice

Prerequisites for every criterion: the stack is running (frontend on `http://localhost:5183`, backend and database up) and Chrome DevTools is open on the Network tab. The note form uses `data-testid` values `note-form`, `note-input`, `note-submit` and `note-form-error`.

## Criterion 1: Clicking "Save note" twice quickly sends exactly one save request, so exactly one note is stored and shown

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field and the "Save note" button | [ ] | [ ] |
| 1.2 | In DevTools, Network tab, set throttling to "Slow 3G" and type `notes` in the filter box | Requests are slowed so a save takes a few seconds | [ ] | [ ] |
| 1.3 | Type `BUG-04 double click` in the "New note" field | The text is shown in the field | [ ] | [ ] |
| 1.4 | Double-click "Save note" quickly | The Network tab lists exactly one `POST` to `/api/notes` | [ ] | [ ] |
| 1.5 | Wait for that request to finish | Exactly one list item reads `BUG-04 double click`, and the field is empty | [ ] | [ ] |
| 1.6 | Set throttling back to "No throttling" and reload the page | After the list loads, `BUG-04 double click` still appears exactly once | [ ] | [ ] |
| 1.7 | Run `npm --prefix frontend exec --no -- vitest run --root frontend src/components/NoteForm.test.tsx` from the repository root | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 2: While a save is in progress the "Save note" button is disabled

Prerequisites: as above, with DevTools throttling on "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Navigate to `http://localhost:5183/` | The "Save note" button is enabled | [ ] | [ ] |
| 2.2 | Type `BUG-04 disabled check` in the "New note" field and click "Save note" once | While the `POST /api/notes` is pending, the button is dimmed, the cursor over it shows not-allowed, and clicking it again adds no new `POST` in the Network tab | [ ] | [ ] |
| 2.3 | Click into the "New note" field and press Enter while the request is still pending (edge case) | No new `POST` appears in the Network tab | [ ] | [ ] |

## Criterion 3: Once the save finishes, successfully or with an error, the button is enabled again

Prerequisites: as above; you can stop and start the backend container or process.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | With throttling back on "No throttling", type `BUG-04 first` and click "Save note" | `BUG-04 first` appears in the list and the button returns to its normal, undimmed style | [ ] | [ ] |
| 3.2 | Type `BUG-04 second` and click "Save note" | `BUG-04 second` appears below it: a second save works after the first finished | [ ] | [ ] |
| 3.3 | Stop the backend, type `BUG-04 failing` and click "Save note" | The message "The note could not be saved. Please try again." appears, the field still reads `BUG-04 failing`, and the button is enabled again | [ ] | [ ] |
| 3.4 | Start the backend again and click "Save note" | `BUG-04 failing` appears in the list once and the error message disappears | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. One request, one stored note | 1.1 to 1.7 | [ ] Pass [ ] Fail |
| 2. Button disabled while saving | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Button enabled again after save or error | 3.1 to 3.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
