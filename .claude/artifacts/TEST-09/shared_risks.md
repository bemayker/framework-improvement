# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds the `build_commit` setting read from `BUILD_COMMIT`
- backend/app/services/version_service.py: adds `get_build_commit()` with the 12-character cap
- backend/app/schemas/version.py: adds `commit` to `VersionResponse`
- backend/app/routers/version.py: returns `commit`
- docker-compose.yml: passes `BUILD_COMMIT` to the backend service
- backend/tests/unit/test_config_unit.py: `build_commit` tests
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/integration/test_version_integration.py: body-shape update and commit tests
- docs/DEVELOPMENT.md: documents `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered there by TEST-05, so TEST-09 does not share that file with BUG-01, TEST-13, CHORE-06 or the other router-registering rows.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, could run concurrently; complete, it created them)
- backend/app/core/config.py may also be modified by TEST-03 (independent, could run concurrently; complete), and by FEAT-15, FEAT-19 and FEAT-20 (independent; CORS_ORIGINS parsing in the same settings module)
- backend/app/routers/version.py may also be modified by FEAT-8 (independent, could run concurrently; adds a version route like TEST-05 and TEST-09)
- docs/DEVELOPMENT.md may also be modified by TEST-03 (independent, could run concurrently; complete)
- BUG-01 (planned concurrently): no shared file. BUG-01 edits backend/app/routers/server_time.py and backend/app/main.py; TEST-09 touches neither.
