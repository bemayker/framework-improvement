# UAT script, BUG-04: Saving a note twice quickly stores it twice

Expanded from the plan's `## Manual verification plan`. No step diverges from what was built.

## Prerequisites
- The stack is running: backend on port 8010 with PostgreSQL, frontend at http://localhost:5183.
- Browser DevTools open on the Network tab, filtered to `notes`.
- Throttling set to "Slow 3G" so a save stays in flight long enough to click twice.

## Criterion 1: A second click while the first save is in flight sends no second POST; the note is stored and listed once

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | "Task Notes" heading, "New note" field and "Save note" button are visible; the Network tab shows one `GET /api/notes` | [ ] | [ ] |
| 1.2 | Type `BUG-04 double click check` in the "New note" field | The text is shown in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" quickly | Exactly one `POST /api/notes` row appears (status 201 once it completes) | [ ] | [ ] |
| 1.4 | Wait for the request to finish | `BUG-04 double click check` appears exactly once in the notes list and the field is empty | [ ] | [ ] |
| 1.5 | Set throttling to "No throttling" and reload the page | `BUG-04 double click check` is still listed exactly once | [ ] | [ ] |
| 1.6 | From the repo root run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: no failed or errored test, exit code 0 | [ ] | [ ] |

## Criterion 2: "Save note" is disabled while a save is in flight and enabled again after success or failure

Prerequisites: as above, with "Slow 3G" throttling on.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Navigate to `http://localhost:5183/`, type `BUG-04 disabled check` in "New note" and click "Save note" once | The button is greyed out and cannot be clicked while the request is pending | [ ] | [ ] |
| 2.2 | Wait for the request to finish | The button is clickable again, `BUG-04 disabled check` is listed once and the field is empty | [ ] | [ ] |
| 2.3 | In DevTools set the network to "Offline", type `BUG-04 retry check` and click "Save note" | The button greys out, then "The note could not be saved. Please try again." appears, the text stays in the field and the button is clickable again | [ ] | [ ] |
| 2.4 | Set the network back to "No throttling" and click "Save note" | `BUG-04 retry check` is listed exactly once and the error message disappears | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1: second click sends no second POST | 1.1 to 1.6 | | |
| 2: button disabled in flight, re-enabled after success or failure | 2.1 to 2.4 | | |

Overall result: [ ] Pass  [ ] Fail

Tester: ______________  Date: ______________
