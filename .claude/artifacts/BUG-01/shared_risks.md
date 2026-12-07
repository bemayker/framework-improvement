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
- backend/app/main.py: import and register the server_time router (FEAT-1's code is absent from main at 9e3cd03, so BUG-01 recreates it); module docstring names the registration
- backend/tests/unit/test_main_unit.py: one test asserting /api/time is registered

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, being planned concurrently in this run; registers or edits the version router wiring in main.py). Serialize the builds when both File Manifests list main.py.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-09 (independent) if it adds a route-registration test, as TEST-05 and TEST-02 did.
- backend/app/main.py may also be modified by BUG-02, FEAT-14, FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, TEST-13 (independent; each registers a router or edits middleware in main.py per the map). Most are cancelled or complete; serialize against any that is dispatched concurrently.
- backend/app/main.py and backend/tests/unit/test_main_unit.py were listed by TEST-02, TEST-03 and TEST-05 (complete, from their trees); no live conflict.
