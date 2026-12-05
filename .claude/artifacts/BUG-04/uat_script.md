# UAT script, BUG-04: Saving a note twice quickly stores it twice

Manual walkthrough. Mark each step Pass or Fail.

## Prerequisites

- The stack is running: backend on its configured port, frontend at `http://localhost:5183`.
- Chrome with DevTools open on the Network tab.
- Criteria 1 and 2 need throttling set to "Slow 3G" so the save stays pending long enough to click twice. Criteria 3 and 4 run with throttling off.
- The tracker description is empty, so these steps follow the plan's four derived criteria.

## Criterion 1: one quick double submission stores one note

Throttling: "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the saved notes list | [ ] | [ ] |
| 1.2 | Enter `Double click check 1` in the "New note" field | The text is shown in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" as fast as possible | The Network tab shows exactly one `POST` to `/api/notes` | [ ] | [ ] |
| 1.4 | Wait for that request to finish | `Double click check 1` appears once in the list and the field is empty | [ ] | [ ] |
| 1.5 | Set throttling to "No throttling" and reload the page | `Double click check 1` still appears exactly once | [ ] | [ ] |

## Criterion 2: button disabled while saving

Throttling: "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Navigate to `http://localhost:5183/` | The "Save note" button is enabled and fully opaque | [ ] | [ ] |
| 2.2 | Enter `Disabled state check` and click "Save note" once | While `POST /api/notes` is pending, the button is dimmed and does not respond to clicks (cursor shows not-allowed) | [ ] | [ ] |
| 2.3 | Wait for the request to finish | The button returns to full opacity and is clickable | [ ] | [ ] |

## Criterion 3: the form accepts a new submission after the save

Throttling: off.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Navigate to `http://localhost:5183/`, enter `Repeat check` and click "Save note" | `Repeat check` appears once in the list, the field is empty, the button is enabled | [ ] | [ ] |
| 3.2 | Enter `Repeat check` again and click "Save note" | A second `Repeat check` item appears below the first (two items with that text) | [ ] | [ ] |
| 3.3 | Stop the backend container, enter `Failure check` and click "Save note" | "The note could not be saved. Please try again." appears, the field still holds `Failure check`, and the button is enabled | [ ] | [ ] |
| 3.4 | Start the backend again and click "Save note" | The error message disappears and `Failure check` appears once in the list | [ ] | [ ] |

## Criterion 4: existing behaviour unchanged

Throttling: off.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Navigate to `http://localhost:5183/` and click "Save note" with the field empty | "Enter a note before saving." appears and the Network tab shows no `POST /api/notes` | [ ] | [ ] |
| 4.2 | Enter three spaces and click "Save note" | The same validation message appears and no request is sent | [ ] | [ ] |
| 4.3 | Enter `  Trim check  ` (two spaces either side) and click "Save note" | `Trim check` appears in the list without the surrounding spaces | [ ] | [ ] |
| 4.4 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. One quick double submission stores one note | 1.1 to 1.5 | [ ] Pass [ ] Fail |
| 2. Button disabled while saving | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Form accepts a new submission after the save | 3.1 to 3.4 | [ ] Pass [ ] Fail |
| 4. Existing behaviour unchanged | 4.1 to 4.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
