# UAT Script: BUG-04 Saving a note twice quickly stores it once

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/BUG-04-double-submit-note` (or, once merged, on `main`).
- No other process bound to the frontend host port `5183`.
- A browser with DevTools. Open the Network tab and filter on `notes`.
- Criterion 2 and 3: DevTools Network throttling available ("Slow 3G").

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the frontend, backend and database services report running.

## Steps

### Criterion 1: two quick submits store the note once

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field, the "Save note" button and the note list | [ ] Pass [ ] Fail |
| 2 | Type `Double click check 1` in the "New note" field | The text appears in the field | [ ] Pass [ ] Fail |
| 3 | Double-click "Save note" quickly | The field clears and exactly one "Double click check 1" item appears in the list; the Network tab shows one `POST /api/notes` with status 201 | [ ] Pass [ ] Fail |
| 4 | Reload the page | The list still shows exactly one "Double click check 1" item | [ ] Pass [ ] Fail |

### Criterion 2: "Save note" is disabled while a save is in flight

Set DevTools Network throttling to "Slow 3G" first, so the save takes a few seconds.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | On `http://localhost:5183/`, type `Slow save check` in "New note" | The text appears | [ ] Pass [ ] Fail |
| 6 | Click "Save note" | While the request is pending the button is greyed out (reduced opacity, not-allowed cursor) and clicking it again does nothing; the Network tab shows a single pending `POST /api/notes` | [ ] Pass [ ] Fail |
| 7 | Wait for the request to finish | One "Slow save check" item appears | [ ] Pass [ ] Fail |

### Criterion 3: "Save note" re-enables after success and after failure

Keep the "Slow 3G" throttling from Criterion 2.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Save `Success check` as in steps 5 and 6, then wait for the request to finish | "Save note" is back to full opacity and clickable | [ ] Pass [ ] Fail |
| 9 | Run `docker compose stop backend`, type `Failure check` and click "Save note" | The message "The note could not be saved. Please try again." appears, the field still holds `Failure check`, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 10 | Run `docker compose start backend` and click "Save note" | One "Failure check" item appears and the error message disappears | [ ] Pass [ ] Fail |

### Criterion 4: a later save is sent normally

Set throttling back to "No throttling".

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | On `http://localhost:5183/`, type `Same text check` and click "Save note" | One "Same text check" item appears | [ ] Pass [ ] Fail |
| 12 | Once the field has cleared, type `Same text check` again and click "Save note" | A second "Same text check" item appears; the Network tab shows two separate `POST /api/notes` requests, each 201 | [ ] Pass [ ] Fail |

### Edge case: click followed by Enter

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 13 | Type `Enter check 1`, click "Save note" and press Enter immediately after | Exactly one "Enter check 1" item appears, and the Network tab shows one new `POST /api/notes` | [ ] Pass [ ] Fail |

### Automated check

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 14 | From the repository root run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 15 | From the repository root run `npx playwright test e2e/tests/BUG-04_double_submit_note.spec.ts` with the stack running | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 15 (4 criterion 1, 3 criterion 2, 3 criterion 3, 2 criterion 4, 1 edge case, 2 automated) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
