# Shared Risk Analysis, BUG-01

## Files this feature will create
- backend/app/routers/server_time.py
- backend/app/schemas/server_time.py
- backend/app/services/server_time_service.py
- backend/tests/unit/test_server_time_service_unit.py
- backend/tests/integration/test_server_time_integration.py
- e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature
- e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md
- .claude/artifacts/BUG-01/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the server-time router in `create_app()`; one docstring sentence.
- backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route`.

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently; planned in this run): its map row says it registers a router in main.py and names BUG-01's server_time registration; serialize the builds when both File Manifests list main.py. BUG-01 does not touch backend/app/core/config.py or the version slice.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-09 (independent, could run concurrently) if its route registration adds a test there, as TEST-05 and TEST-02 did.
- backend/app/main.py may also be modified by TEST-02, TEST-03 and TEST-05 (independent; their own shared_risks list it), all already merged on main, so no live conflict.
- backend/app/main.py is named by the map rows of TEST-13, FEAT-4, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14 and BUG-02 (router or CORS edits); none lists files of its own, and none is scheduled in this run per the dispatch.
