# UAT script, BUG-04: Saving a note twice quickly stores it twice

## Criterion 1: A second submit while the first save is in flight sends no second create request

Prerequisites: the stack is running (backend on http://localhost:8010, frontend on http://localhost:5183) and you use a browser with developer tools (Chrome shown here). The branch is `feature/BUG-04-double-submit-note`. Use the exact texts below so each note can be counted in the list.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open http://localhost:5183 | The "Task Notes" title, the "New note" field and the "Save note" button are shown, with any existing notes listed below | [ ] | [ ] |
| 1.2 | Open developer tools, select the Network tab, set throttling to "Slow 3G" and type `notes` in the filter box | The request list is empty or shows only the earlier GET to /api/notes | [ ] | [ ] |
| 1.3 | Type `Buy milk twice-check` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 1.4 | Double-click "Save note" quickly | After the throttled delay exactly one POST request to /api/notes appears in the Network tab, the field clears, and `Buy milk twice-check` appears once in the list | [ ] | [ ] |
| 1.5 | Reload the page with throttling still on | After loading, `Buy milk twice-check` appears exactly once in the list (the backend stored one row) | [ ] | [ ] |
| 1.6 | Type `Enter twice-check` in the field, press Enter, and press Enter again immediately | One POST request to /api/notes appears, and `Enter twice-check` appears once in the list, also after a reload | [ ] | [ ] |
| 1.7 | Run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 2: "Save note" is disabled while a save is in flight and enabled again after success and after failure

Prerequisites: as for Criterion 1, with Network throttling set to "Slow 3G".

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | On http://localhost:5183 type `Disable check` in the "New note" field and click "Save note" once | The button turns faded with a not-allowed cursor and does not respond to further clicks while the request is pending in the Network tab | [ ] | [ ] |
| 2.2 | Wait for the request to finish | `Disable check` appears in the list, the field is empty, and "Save note" is back to its normal look and clickable | [ ] | [ ] |
| 2.3 | Set Network throttling to "Offline", type `Offline check` in the field and click "Save note" | The button is disabled briefly, then the message "The note could not be saved. Please try again." appears, the field still holds `Offline check`, and "Save note" is clickable again | [ ] | [ ] |
| 2.4 | Set throttling back to "No throttling" and click "Save note" | One POST request to /api/notes appears, the error message disappears, and `Offline check` appears once in the list | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. A second submit while saving sends no second request | 1.1 to 1.7 | [ ] Pass [ ] Fail |
| 2. "Save note" disabled while saving, enabled after success and failure | 2.1 to 2.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
