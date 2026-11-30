# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `Settings.build_commit` read from `BUILD_COMMIT`
- backend/app/services/version_service.py: adds `get_build_commit()` and `BUILD_COMMIT_LENGTH`
- backend/app/schemas/version.py: `VersionResponse` gains `commit`
- backend/app/routers/version.py: handler fills `commit`
- backend/tests/unit/test_version_service_unit.py: build-commit unit tests
- backend/tests/unit/test_config_unit.py: `build_commit` settings tests
- backend/tests/integration/test_version_integration.py: body assertions include `commit`; set, unset and schema tests
- docker-compose.yml: backend environment passes `BUILD_COMMIT`
- .env.example: documents `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered (TEST-05). The map row's main.py warnings against BUG-01, TEST-13 and CHORE-06 therefore do not apply to this plan.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py may also be modified by FEAT-8 (independent, could run concurrently: it adds a version route like TEST-05 and TEST-09, not done in the map)
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, CORS_ORIGINS parsing; cancelled in the tracker per the map, so a conflict arises only if one is revived)
- backend/app/core/config.py is also listed by TEST-03 (complete; no concurrent run expected)
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py and the two version test files are also listed by TEST-05 (complete; this feature extends its files in place)
