# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites

- App stack running: frontend at `http://localhost:5183`, backend and database up.
- Repository checked out on branch `feature/BUG-04-double-submit-note` (or `main` once merged).
- Browser DevTools open on the **Network** tab, filtered to `notes`.
- For criterion 2, DevTools network throttling available ("Slow 3G"); for criterion 3, "Offline" and "No throttling".
- Notes from earlier runs may already be in the list. Every step is about the note you add, not about the list being empty.

## Steps

### Criterion 1: Two quick submissions send one save request and store the note once

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Navigate to `http://localhost:5183/` | The "Task Notes" landing page shows the "New note" field, the "Save note" button and the notes list | [ ] Pass [ ] Fail |
| 1.2 | Type `BUG-04 double click check` in the "New note" field | The text shows in the field | [ ] Pass [ ] Fail |
| 1.3 | Double-click "Save note" as fast as you can | The Network tab shows exactly one `POST /api/notes` with status 201; the field clears; `BUG-04 double click check` appears once in the list | [ ] Pass [ ] Fail |
| 1.4 | Type `BUG-04 enter twice check` in the field, click into it, and press Enter twice quickly | One `POST /api/notes`; the note appears once | [ ] Pass [ ] Fail |
| 1.5 | Reload the page | Each of the two notes is listed exactly once | [ ] Pass [ ] Fail |

### Criterion 2: The Save note button is disabled while a save is in flight

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | In DevTools Network set throttling to "Slow 3G", navigate to `/`, type `BUG-04 slow save` in the "New note" field | The text shows in the field | [ ] Pass [ ] Fail |
| 2.2 | Click "Save note" once | While the request is pending the button is greyed out (reduced opacity, not-allowed cursor) and further clicks do nothing; the Network tab still shows a single `POST /api/notes` | [ ] Pass [ ] Fail |
| 2.3 | Wait for the request to finish | The note appears once and the button returns to its normal look | [ ] Pass [ ] Fail |

### Criterion 3: After the save finishes, success or failure, the button is enabled and a further submit is sent

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Set throttling to "No throttling", navigate to `/`, type `BUG-04 retry check` in the field | The text shows in the field | [ ] Pass [ ] Fail |
| 3.2 | Switch throttling to "Offline", then click "Save note" | The red message "The note could not be saved. Please try again." appears, the text stays in the field, and "Save note" is enabled again | [ ] Pass [ ] Fail |
| 3.3 | Switch throttling back to "No throttling" and click "Save note" | One new `POST /api/notes` returns 201 and `BUG-04 retry check` appears once in the list | [ ] Pass [ ] Fail |
| 3.4 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

## Acceptance criteria coverage

| Acceptance criterion | Verified by steps |
|---|---|
| Submitting twice in quick succession sends one save request and stores the note once | 1.3, 1.4, 1.5 |
| While a save is in flight, "Save note" is disabled | 2.2, 2.3 |
| After the save finishes, success or failure, the button is enabled and a further submission is sent | 3.2, 3.3, 3.4 |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
