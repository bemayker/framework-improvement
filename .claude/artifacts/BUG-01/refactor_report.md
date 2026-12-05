# Refactor report: BUG-01

Result: 1 improvements applied (6 files examined)

Files examined: backend/app/main.py, backend/app/routers/server_time.py, backend/app/schemas/server_time.py, backend/app/services/time_service.py, backend/tests/unit/test_time_service_unit.py, backend/tests/integration/test_server_time_integration.py

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | backend/tests/unit/test_time_service_unit.py | `test_get_current_time_is_computed_per_call` compared two real clock reads, which can be equal within one microsecond (reviewer's check printed 182626 of 200000 equal pairs). Review RECOMMENDED finding. | Excessive complexity (test reliability) | RECOMMENDED | Patch the clock with two fixed instants; test id unchanged |
| 2 | backend/tests/integration/test_server_time_integration.py | `test_get_time_two_calls_return_different_now` had the same structure across two HTTP calls. Judged in scope as the same risk. | Excessive complexity (test reliability) | RECOMMENDED | Same clock patch via `app.services.time_service`; test id unchanged |

No files were created. Tests: 50 passed, 14 skipped (full backend suite), 7 passed in the two changed files.
