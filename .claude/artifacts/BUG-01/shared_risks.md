# Shared Risk Analysis, BUG-01

## Files this feature will create
- backend/app/schemas/server_time.py
- backend/app/services/time_service.py
- backend/app/routers/server_time.py
- backend/tests/unit/test_time_service_unit.py
- backend/tests/integration/test_server_time_integration.py
- e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature
- e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md
- .claude/artifacts/BUG-01/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the server-time router (restores FEAT-1's registration, absent from main after the sandbox reset)
- backend/tests/unit/test_main_unit.py: add a route-registration assertion for `/api/time`

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-02, TEST-03 and TEST-05 (independent; their router registrations are already on main at db7ed11a, so a concurrent conflict arises only if one of them is re-opened)
- backend/tests/unit/test_main_unit.py may also be modified by TEST-02 and TEST-05 (independent; same status as above)
- backend/app/main.py may also be modified by TEST-09 (independent; its current branch lists no main.py change, but the feature map flags it as plausible, so serialize the builds if TEST-09's File Manifest adds main.py)
- backend/app/main.py may also be modified by TEST-06, TEST-07, TEST-13, FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25 and FEAT-26 (independent; their map rows say they register a router or add a route in main.py, no files recorded yet; serialize if any runs concurrently)
- No overlap with TEST-04, TEST-08, TEST-10 or BUG-04 (frontend and E2E files only).
