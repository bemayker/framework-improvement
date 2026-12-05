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
- backend/app/main.py: import and register the server_time router in create_app() (one import, one include_router line, docstring)
- backend/tests/unit/test_main_unit.py: add a test asserting /api/time is registered

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, could run concurrently; it registers or edits the version slice and plausibly main.py). Serialize the builds when TEST-09's manifest lists main.py.
- backend/app/main.py and backend/tests/unit/test_main_unit.py may also be modified by TEST-02 and TEST-05 (independent, their shared_risks list both files; both are already merged on main, so no live conflict expected).
- backend/app/main.py may also be modified by TEST-03 (independent, listed in its shared_risks; already merged on main).
- backend/app/main.py is named in the map notes of TEST-06, TEST-07, TEST-13, FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25, FEAT-26 and BUG-02 (router registration or CORS middleware); per the map these are complete or cancelled, so they are a conflict only if one is re-opened and run concurrently.
- backend/app/main.py may also be edited by CHORE-06 (downstream of BUG-01, so it runs after this item and cannot run concurrently).
