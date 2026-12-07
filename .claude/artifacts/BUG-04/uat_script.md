# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites
- The app stack is running: frontend at `http://localhost:5183`, backend and database reachable (`docker compose up -d` from the repo root).
- The repository is checked out on `feature/BUG-04-double-submit-note`, with `npm` installed for the last step.
- Chrome with DevTools open on the Network tab.

## Criterion 1: A second submit while the first save is in flight sends no second request

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the Save note button and the current note list | [ ] | [ ] |
| 1.2 | In DevTools Network, set throttling to `Slow 3G` | The throttling dropdown reads Slow 3G | [ ] | [ ] |
| 1.3 | Type `BUG-04 double click check` in the New note field | The text appears in the field | [ ] | [ ] |
| 1.4 | Double-click Save note quickly | The button turns semi-transparent and unclickable right after the first click; the Network tab shows exactly one `POST notes` request | [ ] | [ ] |
| 1.5 | Wait for the request to finish | The field clears, `BUG-04 double click check` appears once at the end of the list, and the button is enabled again | [ ] | [ ] |
| 1.6 | Set throttling back to `No throttling` and reload the page | `BUG-04 double click check` is still listed exactly once | [ ] | [ ] |
| 1.7 | Repeat 1.2 with `Slow 3G`, type `BUG-04 enter key check`, then press Enter twice quickly in the field | One `POST notes` request in the Network tab and the note listed once | [ ] | [ ] |

## Criterion 2: Once a save has finished, the form accepts the next submit

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | In DevTools Network, enable `Offline` (landing page open at `http://localhost:5183/`) | The throttling dropdown reads Offline | [ ] | [ ] |
| 2.2 | Type `BUG-04 retry check` and click Save note | The message "The note could not be saved. Please try again." appears, the text stays in the field, and the Save note button is enabled again | [ ] | [ ] |
| 2.3 | Switch throttling back to `No throttling` and click Save note | The error message disappears, the field clears, and `BUG-04 retry check` appears once in the list | [ ] | [ ] |
| 2.4 | Type `BUG-04 second note` and click Save note | It is saved and listed below `BUG-04 retry check`, showing the form accepts a new save after a successful one | [ ] | [ ] |
| 2.5 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run reports no failed or errored test and exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. second submit sends no second request | 1.1 to 1.7 | [ ] Pass  [ ] Fail |
| 2. form accepts the next submit after a save | 2.1 to 2.5 | [ ] Pass  [ ] Fail |

Tester: ____________  Date: ____________
