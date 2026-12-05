# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites

- The stack is running: frontend on `http://localhost:5183`, backend and database up (`docker compose up --build`).
- Repository checked out on branch `feature/BUG-04-double-submit-note` (or later, `main`).
- The browser's DevTools **Network** tab is open. Criterion 1 needs throttling set to "Slow 3G" so the save stays in flight long enough to click twice. Criterion 2 needs "No throttling".
- Notes from earlier runs may already be in the list. Every step is about the note you add.

## Steps

### Criterion 1: A second submit while the first save is in flight sends exactly one create request; the note is stored and shown once

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" page shows the "New note" field and the "Save note" button | [ ] Pass [ ] Fail |
| 1.2 | Type `Buy milk` in the "New note" field | The field shows "Buy milk" | [ ] Pass [ ] Fail |
| 1.3 | Double-click "Save note" quickly | The button turns disabled while the save is pending, and the Network tab shows exactly one `POST /api/notes` request | [ ] Pass [ ] Fail |
| 1.4 | Wait for the request to finish | "Buy milk" appears once in the note list, the field is cleared, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 1.5 | Reload the page | "Buy milk" is listed once (not twice) | [ ] Pass [ ] Fail |
| 1.6 | Type `Call mum`, click into the field, then click "Save note" and immediately press Enter | One `POST /api/notes` in the Network tab, and "Call mum" appears once | [ ] Pass [ ] Fail |
| 1.7 | From the repository root run `npm --prefix frontend test` | The run passes: its summary line reports no failed or errored test, the command exits 0, and `frontend/src/components/NoteForm.test.tsx` is among the files run | [ ] Pass [ ] Fail |

### Criterion 2: After the in-flight save finishes (success or failure), the form accepts the next submission normally

Set throttling back to "No throttling" first.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | On `http://localhost:5183/`, type `Walk dog` and click "Save note" once | "Walk dog" appears in the list, the field clears, and "Save note" is enabled | [ ] Pass [ ] Fail |
| 2.2 | Type `Feed cat` and click "Save note" | "Feed cat" appears below "Walk dog". The form was not left locked | [ ] Pass [ ] Fail |
| 2.3 | Stop the backend container (or set the Network tab to "Offline"), type `Pay rent`, and click "Save note" | The red message "The note could not be saved. Please try again." appears, the field still holds "Pay rent", and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 2.4 | Restore the backend (or set the Network tab back to "No throttling") and click "Save note" again | "Pay rent" appears once in the list and the error message disappears | [ ] Pass [ ] Fail |
| 2.5 | With the field empty, click "Save note" | "Enter a note before saving." appears, and "Save note" stays enabled (an empty submit never locks the form) | [ ] Pass [ ] Fail |

## Acceptance criteria coverage

| Acceptance criterion | Verified by steps |
|---|---|
| A second submit while the first save is in flight sends exactly one create request; the note is stored and shown once | 1.3, 1.4, 1.5, 1.6, 1.7 |
| After the in-flight save finishes (success or failure) the form accepts the next submission normally | 2.1, 2.2, 2.3, 2.4 |
| Edge case: an empty submit never locks the form | 2.5 |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
