# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/BUG-04-double-submit-note` (or, once merged, on `main`).
- The stack running: from the repository root run `docker compose up -d --build`, then `docker compose ps` until `frontend` and `backend` report running.
- Frontend reachable at http://localhost:5183.
- A browser with DevTools open on the Network tab, filtered to `notes`.
- `npm` available and frontend dependencies installed (criterion 3, step 15).

## Steps

### Criterion 1: A quick double click on Save note stores exactly one note, shown once

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the current list of notes | [ ] Pass [ ] Fail |
| 2 | Type `Double click check 1` in the "New note" field | The text appears in the field | [ ] Pass [ ] Fail |
| 3 | Double-click "Save note" as fast as you can | The field clears and `Double click check 1` appears exactly once at the bottom of the list | [ ] Pass [ ] Fail |
| 4 | Look at the Network tab | Exactly one `POST /api/notes` request, with status 201 | [ ] Pass [ ] Fail |
| 5 | Reload the page | `Double click check 1` is still listed exactly once | [ ] Pass [ ] Fail |

### Criterion 2: Button disabled while saving; a further submit sends no second request

Extra prerequisite: DevTools, Network, throttling set to "Slow 3G" so a save stays in flight for a few seconds.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 6 | On `http://localhost:5183/`, type `Slow save check` in the "New note" field | The text appears in the field | [ ] Pass [ ] Fail |
| 7 | Click "Save note" once | The button turns faded (disabled, cursor shows not-allowed) while the request is pending | [ ] Pass [ ] Fail |
| 8 | While it is still faded, click "Save note" again, then click into the field and press Enter | Nothing else happens; the Network tab still shows a single pending `POST /api/notes` | [ ] Pass [ ] Fail |
| 9 | Wait for the request to finish | `Slow save check` appears once in the list, and the Network tab shows exactly one `POST /api/notes` | [ ] Pass [ ] Fail |
| 10 | Set throttling back to "No throttling" | Throttling is off | [ ] Pass [ ] Fail |

### Criterion 3: Usable again after success or failure

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | On `http://localhost:5183/`, type `After success` and click "Save note" once | The note appears in the list, the field is empty and "Save note" is no longer faded | [ ] Pass [ ] Fail |
| 12 | Type `Second note` and click "Save note" | It saves normally, showing that the button really was re-enabled | [ ] Pass [ ] Fail |
| 13 | In DevTools, Network, right-click a `notes` request and choose "Block request URL" (or run `docker compose stop backend`), then type `After failure` and click "Save note" | The red message "The note could not be saved. Please try again." appears, the field still holds `After failure`, and "Save note" is not faded | [ ] Pass [ ] Fail |
| 14 | Unblock the URL (or run `docker compose start backend` and wait for it to answer), then click "Save note" again | `After failure` appears once in the list and the error message disappears | [ ] Pass [ ] Fail |
| 15 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repo root | The run passes: the summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

### Edge case: a whitespace-only note does not disable the button

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 16 | Type three spaces in the "New note" field and click "Save note" | The validation message telling you to enter a note first appears, no `POST /api/notes` is sent, and "Save note" is not faded | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 16 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
