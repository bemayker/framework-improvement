# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read from `BUILD_COMMIT` (default `"unknown"`)
- backend/app/services/version_service.py: add `get_build_commit()` with the 12-character cut
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: fill `commit` in the response
- docker-compose.yml: pass `BUILD_COMMIT` into the backend service environment
- .env.example: document the optional `BUILD_COMMIT` key
- backend/tests/unit/test_config_unit.py: `build_commit` setting tests
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/integration/test_version_integration.py: two-field body assertions, set and unset commit tests

`backend/app/main.py` is NOT modified: TEST-05 already registers the version router, so the map's main.py warnings against TEST-09 do not apply to this plan.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py and backend/tests/integration/test_version_integration.py may also be modified by FEAT-8 (independent, not complete in the map; it adds a version route like TEST-05 and TEST-09, could run concurrently)
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, CORS_ORIGINS parsing; all cancelled in the tracker as of 2026-12-05 and not graph nodes, so a conflict arises only if one is revived)
- backend/app/core/config.py and backend/tests/unit/test_config_unit.py were also modified by TEST-03 (independent, complete): no concurrent risk
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py were created by TEST-05 (independent, complete): no concurrent risk
- docker-compose.yml: no independent item lists it among its files; BUG-01 and CHORE-06 touch backend/app/main.py only, which this plan does not edit
