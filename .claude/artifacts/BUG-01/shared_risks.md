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
- backend/app/main.py: import and register the server-time router (FEAT-1's code is absent from main after reset #1241, so BUG-01 recreates it)
- backend/tests/unit/test_main_unit.py: add a test asserting `/api/time` is registered

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently): it registers or edits the version router there. BUG-01's File Manifest DOES list main.py, so per the map row the two builds must be serialized.
- backend/app/main.py may also be modified by TEST-02, TEST-03, TEST-05, TEST-06, TEST-07, TEST-13, FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14 and BUG-02 (router registration or CORS middleware); TEST-02, TEST-03 and TEST-05 are already present on main, the rest are complete or cancelled in the tracker per the map, so only a still-open one is a live conflict.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-02 and TEST-05 (both list it; their routes are already registered and tested on main).
- No frontend file is touched, so BUG-01 is disjoint from TEST-08, TEST-10, BUG-04 and every footer item.
