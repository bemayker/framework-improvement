# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites
- The app stack is running: frontend at http://localhost:5183, backend and database up.
- Browser DevTools open on the Network tab. Throttling is set to "Slow 3G" so a save stays in flight long enough to click twice.
- No credentials or seeded records are needed.

## Criterion 1: A double submit while a save is in flight sends one save request and stores the note once
| # | Step | Expected result | Pass |
|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" landing page shows the "New note" field, the "Save note" button and the note list | [ ] |
| 1.2 | Type `Double click check 1` in the "New note" field | The text appears in the field | [ ] |
| 1.3 | Double-click "Save note" quickly | The Network tab shows exactly one `POST /api/notes` request | [ ] |
| 1.4 | Wait for the request to finish | `Double click check 1` appears once in the note list and the field is empty | [ ] |
| 1.5 | Reload the page | `Double click check 1` is still listed exactly once | [ ] |
| 1.6 | Edge case: type `Click then Enter check`, click "Save note", then press Enter in the field while the request is pending | Exactly one `POST /api/notes` is sent and the note is listed once | [ ] |

## Criterion 2: "Save note" is disabled while a save is in flight
| # | Step | Expected result | Pass |
|---|---|---|---|
| 2.1 | On `http://localhost:5183/`, type `Disabled check 2` in the "New note" field | The text appears | [ ] |
| 2.2 | Click "Save note" once | While the `POST /api/notes` is pending, the button appears faded with a not-allowed cursor, and clicking it or pressing Enter in the field does nothing | [ ] |
| 2.3 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] |

## Criterion 3: "Save note" is enabled again after success or failure
| # | Step | Expected result | Pass |
|---|---|---|---|
| 3.1 | On `http://localhost:5183/`, type `Re-enable check 3a` and click "Save note" | Once the request finishes, the note is listed and the button is full-opacity and clickable again | [ ] |
| 3.2 | In DevTools Network, set throttling to "Offline", type `Re-enable check 3b` and click "Save note" | The message "The note could not be saved. Please try again." appears, the text stays in the field, and the button is enabled again | [ ] |
| 3.3 | Set throttling back to "No throttling" and click "Save note" | `Re-enable check 3b` is saved and appears once in the list | [ ] |
| 3.4 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] |

## Summary
| Criterion | Steps | Result |
|---|---|---|
| 1. Double submit stores the note once | 1.1 to 1.6 | [ ] Pass / [ ] Fail |
| 2. Save note disabled while saving | 2.1 to 2.3 | [ ] Pass / [ ] Fail |
| 3. Save note enabled after success or failure | 3.1 to 3.4 | [ ] Pass / [ ] Fail |

Tester: ____________  Date: ____________
