# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit`
- backend/app/services/version_service.py: adds `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- backend/app/schemas/version.py: `VersionResponse` gains `commit`
- backend/app/routers/version.py: response composes `commit`
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/unit/test_config_unit.py: `Settings.build_commit` tests
- backend/tests/integration/test_version_integration.py: two-field body assertions, set and unset commit tests
- docker-compose.yml: backend environment passes `BUILD_COMMIT` through
- .env.example: documents `BUILD_COMMIT`

`backend/app/main.py` is NOT modified (TEST-05 already registers the version router), so the map's main.py warning against BUG-01, TEST-13 and the other router-registering items does not apply to this plan.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py may also be modified by FEAT-8 (independent, could run concurrently): its row adds a GET /api/version route like TEST-05 and TEST-09.
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20 and FEAT-23 (independent, could run concurrently): their rows concern CORS_ORIGINS parsing in the same settings module (diagnose-only, no code change expected).
- backend/app/core/config.py and backend/tests/unit/test_config_unit.py were listed by TEST-03 (independent, its files read from the tree); a concurrent edit to the `Settings` dataclass would conflict.
- backend/app/services/version_service.py, backend/app/schemas/version.py, backend/app/routers/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py were listed by TEST-05 (independent, its files read from the tree).
- docker-compose.yml: no independent item lists it; BUG-01 (server_time edge cache) is disjoint from every file above, since this plan leaves backend/app/main.py untouched.
