# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `BUILD_COMMIT` setting (`DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit`)
- backend/app/services/version_service.py: add `get_build_commit()` with the 12-character rule
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: return the commit alongside the version
- backend/tests/unit/test_config_unit.py: `build_commit` tests
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/integration/test_version_integration.py: body assertions gain `commit`; set, unset and schema tests
- docker-compose.yml: pass `BUILD_COMMIT` to the backend service
- .env.example: document the optional `BUILD_COMMIT` key

`backend/app/main.py` is NOT modified: the version router is already registered there (TEST-05), so the map row's main.py warning does not apply to this plan.

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, could run concurrently; they edit the `CORS_ORIGINS` parsing in the same module, so serialize if both are dispatched)
- backend/tests/unit/test_config_unit.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, could run concurrently; their CORS tests live in this file)
- backend/app/routers/version.py, backend/app/services/version_service.py and backend/app/schemas/version.py may also be modified by FEAT-8 (independent, could run concurrently; it adds a version route like TEST-05 and TEST-09)
- docker-compose.yml and .env.example: no independent item lists either file.
- backend/app/main.py is not in this plan, so the main.py conflicts the map row names (BUG-01, TEST-13, CHORE-06, FEAT-14 and the other route-adding items) do not apply.
