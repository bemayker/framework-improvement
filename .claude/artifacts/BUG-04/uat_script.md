# UAT script: BUG-04 Saving a note twice quickly stores it twice

## Scope of this fix

The guard is client-side only, inside the note form. A duplicate `POST /api/notes` sent outside the form (a script, or a retrying client) is not covered and is not tested here. The acceptance criteria were derived from the item title alone, because the item has no description and no human comment.

## Prerequisites

- The stack is running: backend on its configured port, frontend at http://localhost:5183.
- Chrome with DevTools available (Network tab).
- Network throttling set to "Slow 3G" for Criterion 1, so the second action lands before the first save completes. Throttling off for Criterion 2.
- Element ids used: `note-input` (the "New note" field), `note-submit` ("Save note" button), `note-form-error` (message), `note-list` (list).

## Criterion 1: A quick double submit of the note form stores exactly one note, shown once in the list

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open http://localhost:5183 | The page titled "Task Notes" shows the "New note" field, the "Save note" button and the note list | [ ] | [ ] |
| 1.2 | Type `BUG-04 double click check` in the "New note" field | The text appears in the field | [ ] | [ ] |
| 1.3 | Double click "Save note" | The second click has no effect: in the Network tab exactly one `POST /api/notes` request appears, and in the DevTools Elements panel the button carries the `disabled` attribute while that request is pending (the button keeps its dark colour, so it does not look greyed out) | [ ] | [ ] |
| 1.4 | Wait for the request to complete | The field clears, the button is enabled again, and `BUG-04 double click check` appears exactly once in the note list | [ ] | [ ] |
| 1.5 | Reload the page | After the list loads, `BUG-04 double click check` still appears exactly once | [ ] | [ ] |
| 1.6 | Type `BUG-04 enter check` in the field, click "Save note" and immediately press Enter while the field still has focus | One `POST /api/notes` in the Network tab, and after reload `BUG-04 enter check` appears exactly once | [ ] | [ ] |
| 1.7 | Set throttling back to "No throttling", then run `npm --prefix frontend test -- src/components/NoteForm.test.tsx` from the repository root | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 2: Once a save has completed, succeeded or failed, the form accepts the next submit again

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Type `BUG-04 first` in the "New note" field and click "Save note" | `BUG-04 first` appears in the list and the field clears | [ ] | [ ] |
| 2.2 | Type `BUG-04 second` and click "Save note" | `BUG-04 second` appears in the list below `BUG-04 first`; the button was not stuck in a disabled state | [ ] | [ ] |
| 2.3 | Stop the backend container (or, in the DevTools Network tab, block the request URL `/api/notes`), then type `BUG-04 retry` and click "Save note" | The message "The note could not be saved. Please try again." appears, the text `BUG-04 retry` stays in the field, and the button is enabled | [ ] | [ ] |
| 2.4 | Restart the backend (or remove the request block), then click "Save note" again | `BUG-04 retry` appears once in the list and the error message disappears | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. A quick double submit stores exactly one note | 1.1 to 1.7 | [ ] Pass  [ ] Fail |
| 2. The form accepts the next submit after a save completes | 2.1 to 2.4 | [ ] Pass  [ ] Fail |

Tester: ____________  Date: ____________  Overall: [ ] Pass  [ ] Fail
