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
- backend/app/main.py: import and register the server time router (`app.include_router(server_time_router)`), docstring names BUG-01. BUG-01 MUST edit this file: FEAT-1's router is absent from main at 07d1ef9b.
- backend/tests/unit/test_main_unit.py: add a route-registration test for `/api/time`

## Potential conflicts with other independent features
- backend/app/main.py may also be modified by TEST-09 (independent, planning concurrently in this run; it registers or edits the version slice and plausibly main.py). Serialize the builds when both File Manifests list main.py; the edits are additive (separate import and include_router lines), so a rebase conflict is textual only.
- backend/tests/unit/test_main_unit.py may also be modified by TEST-09 if it adds a route-registration test (the TEST-02 and TEST-05 pattern); same serialization.
- backend/app/main.py is also listed by TEST-02, TEST-03 and TEST-05 (all complete), and named in the map notes of TEST-06, TEST-07, TEST-13, FEAT-4, FEAT-7, FEAT-8, FEAT-10, FEAT-12, FEAT-14 and BUG-02 (complete or cancelled); no conflict with a concurrently running item unless one of those is re-opened.
- Disjoint from TEST-08, BUG-04 and TEST-10 (frontend only).
