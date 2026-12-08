# Refactor report: BUG-04

Result: 1 improvements applied (2 files examined)

Files examined: frontend/src/components/NoteForm.tsx, frontend/src/components/NoteForm.test.tsx

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | frontend/src/components/NoteForm.test.tsx | Review RECOMMENDED: the two re-enable tests (lines 106-127) only asserted the button was enabled, so dropping `isSavingRef.current = false` from `finally` would pass both while later submits were silently dropped | Review finding (test coverage) | RECOMMENDED | Applied: each test now submits a second time and asserts `createNote` was called twice; the failure test uses `mockRejectedValueOnce` then `mockResolvedValueOnce` |

Checklist pass over NoteForm.tsx: no naming, DRY, dead-code, complexity, layering, import or structure findings. No files created.

Tests: frontend `npm --prefix frontend test`: 39 passed, 0 failed.
