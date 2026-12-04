# Shared Risk Analysis, TEST-07

## Files this feature will create
- backend/app/schemas/uptime.py
- backend/app/services/uptime_service.py
- backend/app/routers/uptime.py
- backend/tests/unit/test_uptime_service_unit.py
- backend/tests/integration/test_uptime_integration.py
- e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md
- e2e/uat/scenarios/TEST-07_uptime_endpoint.feature
- .claude/artifacts/TEST-07/uat_script.md

## Existing files this feature will modify
- backend/app/main.py: register the uptime router in `create_app` and capture the process start in `lifespan`
- backend/tests/unit/test_main_unit.py: add the uptime route registration test

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-06 (independent, could run concurrently): its shared_risks lists main.py (echo router registration)
- backend/tests/unit/test_main_unit.py may also be modified by TEST-06 (independent, could run concurrently): its shared_risks lists it
- backend/app/main.py may also be modified by TEST-02, TEST-03 and TEST-05 (independent, listed in their shared_risks); all three are already merged on main, so this is a historical overlap rather than a live concurrency risk
- backend/tests/unit/test_main_unit.py may also be modified by TEST-02 and TEST-05 (independent, listed in their shared_risks; both already merged on main)
- backend/app/main.py may also be modified by FEAT-1, TEST-09, TEST-13, BUG-01, BUG-02, FEAT-4, FEAT-5, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14, FEAT-16, FEAT-21, FEAT-24, FEAT-25 and FEAT-26 (independent, could run concurrently): their feature-map rows state they register a router, add a route or edit middleware in main.py; none has a shared_risks.md file list yet, so this rests on the map notes
- backend/app/main.py `lifespan` is touched only by this item among the neighbours whose notes are specific (TEST-03 added it, merged); a concurrent item editing the CORS middleware (BUG-02) sits in the same function `create_app`, so a textual merge conflict is likely even if the edits are logically disjoint
