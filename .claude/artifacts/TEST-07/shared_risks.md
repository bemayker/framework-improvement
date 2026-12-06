# Shared Risk Analysis, TEST-07

## Files this feature will create
- backend/app/schemas/uptime.py
- backend/app/services/uptime_service.py
- backend/app/routers/uptime.py
- backend/tests/unit/test_uptime_service_unit.py
- backend/tests/integration/test_uptime_integration.py
- e2e/uat/scenarios/TEST-07_uptime_endpoint.feature
- e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md
- .claude/artifacts/TEST-07/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: import and register the uptime router; capture the startup mark onto `app.state` in `create_app()`; one docstring line.
- backend/tests/unit/test_main_unit.py: two new tests (uptime route registered, startup mark captured).

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-06 (independent, could run concurrently): its branch `feature/TEST-06-echo-endpoint` lists `backend/app/main.py` (echo router registration).
- backend/tests/unit/test_main_unit.py may also be modified by TEST-06 (independent, could run concurrently): its branch lists the same file (a route-registration test).
- backend/app/main.py is named, without a file list, by the map rows of FEAT-1, TEST-09, TEST-13 and BUG-01 (each registers a router there), and by FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14 and BUG-02; none has a `shared_risks.md` yet, so the overlap is the map's own note, not a measured file list. Serialize TEST-07's build against any of them that is active at the same time.
- TEST-02, TEST-03 and TEST-05 also list `backend/app/main.py` and `backend/tests/unit/test_main_unit.py`, but their files resolve from the tree (already merged on main), so they cannot run concurrently with this item: no live conflict.
- Disjoint from TEST-08 and every frontend-only row: this feature touches no file under `frontend/` or `e2e/tests/`.
