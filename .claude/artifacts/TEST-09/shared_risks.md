# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/schemas/version.py: `VersionResponse` gains `commit: str`
- backend/app/core/config.py: `Settings.build_commit` read from `BUILD_COMMIT`
- backend/app/services/version_service.py: `get_build_commit()`
- backend/app/routers/version.py: handler returns the commit
- backend/Dockerfile: `BUILD_COMMIT` build argument exported as an environment variable
- docker-compose.yml: backend `build.args` passes `BUILD_COMMIT`
- .env.example: optional `BUILD_COMMIT` line
- backend/tests/unit/test_version_service_unit.py: commit tests
- backend/tests/unit/test_config_unit.py: settings test
- backend/tests/integration/test_version_integration.py: set and unset paths, body shape updated
- docs/DEVELOPMENT.md: one line on `BUILD_COMMIT`

backend/app/main.py is NOT modified: the version router is already registered there on current main.

## Potential conflicts with other independent features
- backend/app/main.py: no conflict. BUG-01 (independent, planned concurrently) registers a server_time router there; TEST-09 does not touch main.py, so the two builds need not be serialized on it.
- backend/app/schemas/version.py, backend/app/services/version_service.py, backend/app/routers/version.py, backend/tests/unit/test_version_service_unit.py, backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, complete; its code is the base this item extends, no concurrent run expected)
- backend/app/core/config.py and docs/DEVELOPMENT.md may also be modified by TEST-03 (independent, complete)
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20, FEAT-22, FEAT-23 (independent, cancelled in the tracker per the map; CORS_ORIGINS parsing in the same module)
- backend/app/routers/version.py and backend/app/schemas/version.py may also be modified by FEAT-8 (independent, adds a version route like TEST-05 and TEST-09; status ➖ in the map)
- docker-compose.yml and .env.example: no independent item lists them
