# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add `BUILD_COMMIT`-backed `Settings.build_commit` (default "unknown")
- backend/app/services/version_service.py: add `get_build_commit()` (first 12 characters)
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: return `commit` in the response
- backend/tests/unit/test_config_unit.py: build_commit tests
- backend/tests/unit/test_version_service_unit.py: get_build_commit tests
- backend/tests/integration/test_version_integration.py: set and unset commit tests, existing body assertions updated
- .env.example: document BUILD_COMMIT
- docker-compose.yml: pass BUILD_COMMIT to the backend service

backend/app/main.py is NOT modified: the version router is already registered on the current main (TEST-05).

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, CORS_ORIGINS parsing in the same module; different field, low textual overlap, serialize if run concurrently)
- backend/app/core/config.py and backend/tests/unit/test_config_unit.py were listed by TEST-03 (independent, complete)
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py and backend/tests/integration/test_version_integration.py were listed by TEST-05 (independent, complete) and may also be modified by FEAT-8 (independent, adds a version route; serialize if run concurrently)
- docker-compose.yml and .env.example: no independent item lists them
- backend/app/main.py: BUG-01 (independent, planned in parallel) edits it; TEST-09 does not, so no conflict on that file
