# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read from `BUILD_COMMIT`
- backend/app/services/version_service.py: add `get_build_commit()` and its constants
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: pass the commit into the response
- backend/Dockerfile: declare the `BUILD_COMMIT` build argument and bake it into the environment
- docker-compose.yml: forward `BUILD_COMMIT` as a backend build argument
- .env.example: document the optional `BUILD_COMMIT`
- backend/tests/unit/test_version_service_unit.py: commit unit tests
- backend/tests/unit/test_config_unit.py: `build_commit` setting tests
- backend/tests/integration/test_version_integration.py: body-shape update plus commit tests

backend/app/main.py is NOT modified: the version router is already registered (TEST-05).

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, could run concurrently; their map rows say they edit CORS_ORIGINS parsing there). The edit here is an additive field on `Settings`, a different region of the file, but serialize if run concurrently.
- backend/app/main.py: no conflict with BUG-01, TEST-13, CHORE-06 or the FEAT-14/16/21/24/25/26 route items, because this feature does not touch the file. The map's shared_risk_notes warning for TEST-09 and main.py no longer applies.
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py and backend/tests/unit/test_version_service_unit.py, backend/tests/integration/test_version_integration.py are also listed by TEST-05 (complete), so no concurrent conflict.
- backend/app/core/config.py and docker-compose-adjacent docs are also listed by TEST-03 (complete), so no concurrent conflict.
- BUG-02 also edits backend/app/core/config.py but is downstream of TEST-09 in the map, so it cannot run concurrently.
