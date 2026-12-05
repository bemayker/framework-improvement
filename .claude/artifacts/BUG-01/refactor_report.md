# Refactor report: BUG-01

Result: 1 improvements applied (11 files examined)

Files examined: the 10 changed files on the branch plus backend/app/main.py's neighbours were checked against the Section 3 categories (naming, DRY, dead code, complexity, layering, imports, file structure). The backend source, schema, service and tests are clean: layering is router, service, schema; no dead code or unused imports.

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature | Last scenario titled "A HEAD request..." but sends POST expecting 405; last Then is advice, Given duplicates the Background (review RECOMMENDED) | Naming consistency | RECOMMENDED | Renamed to "A POST request to /api/time is rejected with 405 (edge case)"; removed the advice-only Then and the duplicated Given. APPLIED |

Declined: none.

Not changed, noted: the manual UAT script row 3.4 ("Use GET only ... A HEAD request is not a GET") is a manual tester hint, not part of the finding; left as is.

Tests after the change: backend pytest 50 passed, 14 skipped (database-backed tests, no database recorded for this run), 0 failed.
