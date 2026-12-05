# UAT Script: BUG-04 Saving a note twice quickly stores it twice

Expanded from the plan's Manual verification plan. Mark each step Pass or Fail.

## Prerequisites

- The app stack is running: backend on http://localhost:8010, frontend on http://localhost:5183 (`docker compose up -d`).
- A browser with DevTools open on the Network tab, filtered to `notes`.
- Use a fresh text per run if earlier notes with the same text are in the list.

## Criterion 1: A quick double submit stores the note once

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the current note list | [ ] | [ ] |
| 1.2 | Type `Double click check 1` in the "New note" field | The text is in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" as fast as you can | Exactly one `POST /api/notes` row appears in the Network tab (status 201) | [ ] | [ ] |
| 1.4 | Look at the note list | `Double click check 1` appears exactly once, and the field is empty | [ ] | [ ] |
| 1.5 | Type `Click then Enter check`, click "Save note" and immediately press Enter | Again one `POST /api/notes` row, and the note appears once in the list | [ ] | [ ] |
| 1.6 | Reload the page | Each of the two notes still appears exactly once | [ ] | [ ] |

## Criterion 2: Button disabled and submits ignored while saving

Extra prerequisite: in the DevTools Network tab set throttling to `Slow 3G` so the save stays in flight for a few seconds.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Navigate to `http://localhost:5183/` | The page loads (slowly) | [ ] | [ ] |
| 2.2 | Type `Slow save check` in "New note" and click "Save note" | The button turns greyed out and cannot be clicked while the request is pending | [ ] | [ ] |
| 2.3 | While it is greyed out, click it again and press Enter in the field | No second `POST /api/notes` row appears | [ ] | [ ] |
| 2.4 | Wait for the request to finish | `Slow save check` appears once in the list and the button is clickable again | [ ] | [ ] |
| 2.5 | Set throttling back to `No throttling` | Throttling is off | [ ] | [ ] |

## Criterion 3: The form accepts the next submit after the save settles

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Navigate to `http://localhost:5183/`, type `First after settle` and click "Save note" | The note appears in the list, the field is empty and "Save note" is enabled | [ ] | [ ] |
| 3.2 | Type `Second after settle` and click "Save note" | It is saved too and appears once in the list | [ ] | [ ] |
| 3.3 | Stop the backend (`docker compose stop backend`), type `Save while down` and click "Save note" | The message "The note could not be saved. Please try again." appears, the field still reads `Save while down`, and "Save note" is enabled again | [ ] | [ ] |
| 3.4 | Start the backend (`docker compose start backend`) and click "Save note" | The note is saved, appears once, and the error message disappears | [ ] | [ ] |
| 3.5 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. A quick double submit stores the note once | 1.1 to 1.6 | [ ] Pass [ ] Fail |
| 2. Button disabled and submits ignored while saving | 2.1 to 2.5 | [ ] Pass [ ] Fail |
| 3. The form accepts the next submit after the save settles | 3.1 to 3.5 | [ ] Pass [ ] Fail |

Overall: [ ] Pass [ ] Fail

Tester: ____________  Date: ____________
