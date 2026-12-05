# UAT Script: BUG-04 Saving a note twice quickly stores it twice

## Prerequisites
- The stack is running (backend on its configured port, frontend at http://localhost:5183).
- Chrome with DevTools available.
- Criterion 3 needs the backend stoppable and restartable (`docker compose stop backend` and `docker compose start backend`, or stop and restart the uvicorn process).

## Criterion 1: a second submit during an in-flight save stores the note once
Prerequisite: Network throttling set to "Slow 3G" (step 2).
1. [ ] Open http://localhost:5183/ in Chrome. Expected: the "Task Notes" page shows the "New note" field, the Save note button and the current note list.
2. [ ] Open DevTools (F12), go to the Network tab, set the throttling dropdown to "Slow 3G". Expected: requests now take several seconds.
3. [ ] Type `Buy oat milk` in the "New note" field. Expected: the text appears in the field.
4. [ ] Double-click Save note quickly. Expected: exactly one `notes` request with method POST appears in the Network tab.
5. [ ] Wait for the request to finish. Expected: "Buy oat milk" appears once at the end of the list and the field is empty.
6. [ ] Set throttling back to "No throttling" and reload the page. Expected: "Buy oat milk" is still listed exactly once.
7. [ ] Edge case: with throttling on "Slow 3G", type `Buy oat milk` again, click Save note once and wait for it to finish, then repeat the same save once more. Expected: after both completed saves "Buy oat milk" appears as a second list entry; two deliberate saves are both stored.
8. [ ] With throttling on "Slow 3G", type a new text and press Enter twice quickly in the field. Expected: exactly one POST in the Network tab and one new list entry.

## Criterion 2: Save note is disabled while saving and enabled again afterwards
Prerequisite: throttling set to "Slow 3G".
1. [ ] Type `Call the plumber` in the "New note" field and click Save note once. Expected: the button turns faded (reduced opacity) and the mouse cursor over it shows "not allowed" while the POST is pending.
2. [ ] Wait for the POST to finish. Expected: "Call the plumber" appears in the list and Save note returns to its normal solid style and is clickable.

## Criterion 3: the form is not locked after a failed save
Prerequisite: frontend running at http://localhost:5183, page loaded, then the backend stopped.
1. [ ] Type `Renew passport` in the "New note" field and click Save note. Expected: the red message "The note could not be saved. Please try again." appears and the field still reads `Renew passport`.
2. [ ] Check Save note. Expected: it is in its normal solid style, not faded.
3. [ ] Start the backend again and click Save note. Expected: a new POST is sent, "Renew passport" appears once in the list, the error message disappears and the field is empty.

## Automated checks
1. [ ] Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx`. Expected: the run passes: its summary line reports no failed or errored test and the command exits 0.
2. [ ] With the stack running, run the Playwright spec `e2e/tests/BUG-04_double_submit_note.spec.ts` through the project's configured E2E command. Expected: the run passes: no failed test on its summary line, exit code 0.

## Summary

| Criterion | Steps | Result (Pass/Fail) | Notes |
|---|---|---|---|
| 1. Second submit during a save sends no second POST | 1-8 | | |
| 2. Save note disabled while saving, enabled after | 1-2 | | |
| 3. Form not locked after a failed save | 1-3 | | |
| Automated checks | 1-2 | | |

Corrections against the plan: Criterion 1 gained an Enter-twice step (8) matching the E2E spec's second test, and a same-text-saved-twice-deliberately edge-case step (7) from the plan's UAT scenarios; the Criterion 3 prerequisite was reworded so the page is loaded before the backend is stopped.
