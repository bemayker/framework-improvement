# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read from `BUILD_COMMIT` (default "unknown")
- backend/app/services/version_service.py: add `get_build_commit()` (truncates to 12 characters)
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: fill `commit` in the response
- backend/tests/unit/test_version_service_unit.py: build-commit unit tests
- backend/tests/unit/test_config_unit.py: `BUILD_COMMIT` resolution tests
- backend/tests/integration/test_version_integration.py: two-field body and set/unset commit tests
- docker-compose.yml: backend `environment:` gains `BUILD_COMMIT`
- .env.example: documents `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered there by TEST-05.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py, backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, could run concurrently; its files are on main already, so this is a conflict only if TEST-05 is re-opened)
- backend/app/core/config.py may also be modified by TEST-03 (independent, could run concurrently; its files are on main already)
- BUG-01 (planned concurrently in this run): no overlap. Its map row names backend/app/routers/server_time.py and backend/app/main.py; this plan lists neither, so the map's "serialize when both File Manifests list main.py" condition does not trigger. The row's mention of core/config.py for TEST-09 is a guess this plan confirms; BUG-01's own row does not list config.py.
- BUG-02 changes CORS_ORIGINS parsing in backend/app/core/config.py, but it is downstream of TEST-09 (not independent), so the dependency graph already orders it after this item.
