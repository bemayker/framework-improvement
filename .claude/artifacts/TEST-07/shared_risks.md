# Shared Risk Analysis, TEST-07

## Files this feature will create
- backend/app/schemas/uptime.py
- backend/app/services/uptime_service.py
- backend/app/routers/uptime.py
- backend/tests/unit/test_uptime_service_unit.py
- backend/tests/unit/test_uptime_schema_unit.py
- backend/tests/integration/test_uptime_integration.py
- e2e/uat/scenarios/TEST-07_uptime_endpoint.feature
- e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md
- .claude/artifacts/TEST-07/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the uptime router; docstring names TEST-07.
- backend/tests/unit/test_main_unit.py: add a test asserting `/api/uptime` is registered.

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-06 (independent, could run concurrently). TEST-06's branch lists it and a TEST-06 build has handover records dated today, so this is a live overlap: serialize, or expect a trivial conflict in the router import and `include_router` block.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-06 (independent, could run concurrently): both append a route-registration test.
- backend/app/main.py may also be modified by TEST-02, TEST-03 and TEST-05 (independent per the map, already merged on main; listed for completeness, no live overlap).
- backend/tests/unit/test_main_unit.py may also be modified by TEST-02 and TEST-05 (independent, already merged; no live overlap).
- backend/app/main.py may also be modified by FEAT-1, TEST-09, TEST-13, BUG-01, BUG-02, CHORE-06, FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25 and FEAT-26 (independent, could run concurrently): each registers a router or edits middleware in the same file per its map row; none has a `shared_risks.md` listing files yet.
- Disjoint from TEST-08 and the other frontend-only items: no shared file.
