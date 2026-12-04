# Shared Risk Analysis, BUG-01

## Files this feature will create
- backend/app/schemas/server_time.py
- backend/app/services/server_time_service.py
- backend/app/routers/server_time.py
- backend/tests/unit/test_server_time_service_unit.py
- backend/tests/integration/test_server_time_integration.py
- e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature
- e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md
- .claude/artifacts/BUG-01/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the server-time router (one `include_router` line, one import, one docstring clause)
- backend/tests/unit/test_main_unit.py: add a test asserting `/api/time` is registered

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently): its map row says it registers or edits the version wiring there; serialize the builds.
- backend/app/main.py may also be modified by FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25, FEAT-26, FEAT-10, FEAT-12, FEAT-7, FEAT-8, TEST-13 and BUG-02 (independent, each adds a router or edits middleware in the app factory per their map rows); serialize with any of them that is scheduled concurrently.
- backend/app/main.py and backend/tests/unit/test_main_unit.py are listed by TEST-02, TEST-03 and TEST-05 (independent, complete): no live conflict, recorded for completeness.
- Router registration line in backend/app/main.py: CHORE-06 is downstream of BUG-01, not independent, so it is ordered after this item rather than a conflict.
