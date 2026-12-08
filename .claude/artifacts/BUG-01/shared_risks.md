# Shared Risk Analysis, BUG-01

## Files this feature will create
- backend/app/routers/server_time.py
- backend/app/services/server_time_service.py
- backend/app/schemas/server_time.py
- backend/tests/integration/test_server_time_integration.py
- backend/tests/unit/test_server_time_service_unit.py
- e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature
- e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md
- .claude/artifacts/BUG-01/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the server time router (FEAT-1's router, absent from main after the sandbox reset)
- backend/tests/unit/test_main_unit.py: add a route-registration test for `/api/time`

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently; it registers or edits the version slice and plausibly main.py). Serialize the builds when both File Manifests list main.py.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-09 (independent, could run concurrently) if it adds a route-registration test, as TEST-05 and TEST-02 did.
- backend/app/main.py is also listed by TEST-02, TEST-03 and TEST-05 (neighbours call, files from tree) and named by TEST-06, TEST-07, TEST-13, BUG-02, FEAT-4 to FEAT-8, FEAT-10 to FEAT-14, FEAT-16, FEAT-21 and FEAT-24 to FEAT-26 in their map notes (independent, router registration or CORS middleware); those are complete or cancelled in the tracker, so they conflict only if re-run concurrently.
- backend/tests/unit/test_main_unit.py is also listed by TEST-02 and TEST-05 (independent, complete).
- CHORE-06 (downstream follow-up of BUG-01) plausibly edits backend/app/main.py and the server time slice; it depends on BUG-01, so it cannot run concurrently.
