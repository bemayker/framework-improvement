# UAT script, BUG-04: A double-clicked "Save note" stores the note once

Frontend at `http://localhost:5183`, backend published on `http://localhost:8010`. The browser calls `POST http://localhost:8010/api/notes` directly (cross-origin, preceded by a CORS preflight).

## Criterion 1: A double submit stores the note once

Prerequisites: the stack is up (`docker compose up -d --build` from the repo root); a browser with DevTools open on the Network tab, filtered to `notes`.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the current list | [ ] | [ ] |
| 1.2 | Type `Double click check 1` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" quickly | Exactly one `POST /api/notes` row appears in the Network tab, and `Double click check 1` appears once in the list | [ ] | [ ] |
| 1.4 | Reload the page | `Double click check 1` is still listed exactly once | [ ] | [ ] |
| 1.5 | Type `Enter check 1`, click "Save note" and press Enter immediately (edge case) | One `POST /api/notes` row, and `Enter check 1` appears once | [ ] | [ ] |
| 1.6 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 2: "Save note" is disabled while saving

Prerequisites: as above, with DevTools Network throttling set to "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | On `/`, type `Slow save check` in the "New note" field | The text appears | [ ] | [ ] |
| 2.2 | Click "Save note" once | The button turns semi-transparent with a not-allowed cursor, and clicking it again does nothing (no second `POST /api/notes` row) | [ ] | [ ] |
| 2.3 | Wait for the request to finish | `Slow save check` appears once in the list | [ ] | [ ] |

## Criterion 3: "Save note" is enabled again after the save settles

Prerequisites: as above, with throttling back to "No throttling".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | On `/`, type `Re-enable check` and click "Save note" | The note is listed and the field is empty; the button is fully opaque again | [ ] | [ ] |
| 3.2 | Type `Second note after re-enable` and click "Save note" | It saves and is listed, proving the button works again | [ ] | [ ] |
| 3.3 | Stop the backend (`docker compose stop backend`) or set DevTools to "Offline", type `Failing save`, click "Save note" (edge case) | The message "The note could not be saved. Please try again." appears, `Failing save` stays in the field, and the button is enabled again | [ ] | [ ] |
| 3.4 | Restore the backend (`docker compose start backend`) or go back online and click "Save note" | `Failing save` is saved and listed once | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. A double submit stores the note once | 1.1 to 1.6 | [ ] Pass [ ] Fail |
| 2. "Save note" is disabled while saving | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. "Save note" is enabled again after the save settles | 3.1 to 3.4 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
