# Shared Risk Analysis, BUG-01

## Files this feature will create
- backend/app/routers/server_time.py
- backend/app/schemas/server_time.py
- backend/app/services/server_time_service.py
- backend/tests/unit/test_server_time_service_unit.py
- backend/tests/integration/test_server_time_integration.py
- e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md
- e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature
- .claude/artifacts/BUG-01/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the server time router (FEAT-1's registration, absent from main after the sandbox reset)
- backend/tests/unit/test_main_unit.py: add a test that `/api/time` is registered

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently; its map row says it registers a router there). Serialize the builds when TEST-09's File Manifest lists main.py.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-09 (independent, could run concurrently) if it adds a route-registration test, as TEST-05 and TEST-02 did.
- backend/app/main.py may also be modified by BUG-02 (independent; CORS middleware edit; cancelled in the tracker per its map row, so no conflict unless it is reopened).
- backend/app/main.py may also be modified by any other open item that registers a router there (map rows for TEST-13, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25, FEAT-26); none lists files of its own in its shared_risks, so the overlap is by map note only.
- CHORE-06 is downstream of BUG-01 (its follow-up), not independent; it plausibly edits the same server time files after this merges.
