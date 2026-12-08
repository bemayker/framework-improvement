# UAT Script: BUG-04 Double submit of the note form stores one note

## Prerequisites
- The stack is running (`docker compose up`): frontend at http://localhost:5183, backend answering on its configured API base URL, database up.
- A browser with DevTools open on the Network tab, filtered to `notes`.

## Criterion 1: A quick double click on Save note stores exactly one note, shown once

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the current list of notes | [ ] | [ ] |
| 1.2 | Type `Double click check 1` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 1.3 | Double-click "Save note" as fast as you can | The field clears and `Double click check 1` appears exactly once at the bottom of the list | [ ] | [ ] |
| 1.4 | Look at the Network tab | Exactly one `POST /api/notes` request, with status 201 | [ ] | [ ] |
| 1.5 | Reload the page | `Double click check 1` is still listed exactly once | [ ] | [ ] |

## Criterion 2: Button disabled while saving; a further submit sends no second request

Extra prerequisite: DevTools, Network, throttling set to "Slow 3G" so a save stays in flight for a few seconds.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | On `http://localhost:5183/`, type `Slow save check` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 2.2 | Click "Save note" once | The button turns faded (disabled, cursor shows not-allowed) while the request is pending | [ ] | [ ] |
| 2.3 | While it is still faded, click "Save note" again, then click into the field and press Enter | Nothing else happens; the Network tab still shows a single pending `POST /api/notes` | [ ] | [ ] |
| 2.4 | Wait for the request to finish | `Slow save check` appears once in the list, and the Network tab shows exactly one `POST /api/notes` | [ ] | [ ] |
| 2.5 | Set throttling back to "No throttling" | Throttling is off | [ ] | [ ] |

## Criterion 3: Usable again after success or failure

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | On `http://localhost:5183/`, type `After success` and click "Save note" once | The note appears in the list, the field is empty and "Save note" is no longer faded | [ ] | [ ] |
| 3.2 | Type `Second note` and click "Save note" | It saves normally, showing that the button really was re-enabled | [ ] | [ ] |
| 3.3 | In DevTools Network, right-click a `notes` request and choose "Block request URL" (or run `docker compose stop backend`), then type `After failure` and click "Save note" | The red message "The note could not be saved. Please try again." appears, the field still holds `After failure`, and "Save note" is not faded | [ ] | [ ] |
| 3.4 | Unblock the URL (or `docker compose start backend` and wait for it to answer), then click "Save note" again | `After failure` appears once in the list and the error message disappears | [ ] | [ ] |
| 3.5 | Run the frontend tests: `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] | [ ] |

## Edge case: a whitespace-only note does not disable the button

Added at build time: the plan's Testing Strategy names this UAT edge case, but its Manual verification plan carries no steps for it.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | On `http://localhost:5183/`, type three spaces in the "New note" field and click "Save note" | The message "Enter a note before saving." appears, "Save note" is not faded, and the Network tab shows no `POST /api/notes` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Double click stores one note | 1.1 to 1.5 | | |
| 2. Disabled while saving | 2.1 to 2.5 | | |
| 3. Usable again after success or failure | 3.1 to 3.5 | | |
| Edge case: whitespace-only note | E.1 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
