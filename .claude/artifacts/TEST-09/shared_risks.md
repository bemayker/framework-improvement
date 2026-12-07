# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read from `BUILD_COMMIT`
- backend/app/services/version_service.py: add `get_build_commit()` with 12-character truncation
- backend/app/schemas/version.py: add `commit` to `VersionResponse`
- backend/app/routers/version.py: return `commit` alongside `version`
- docker-compose.yml: pass `BUILD_COMMIT` to the backend service
- .env.example: document `BUILD_COMMIT`
- backend/tests/unit/test_config_unit.py: build_commit cases
- backend/tests/unit/test_version_service_unit.py: get_build_commit cases
- backend/tests/integration/test_version_integration.py: commit in the response body

## Potential conflicts with other independent features
- backend/app/main.py is NOT modified by this feature (the version router is already registered on main), so the map's main.py warning against BUG-01, TEST-13 and CHORE-06 does not apply to this plan.
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, complete) and FEAT-8 (independent, adds a version route; cancelled in the tracker).
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20 and FEAT-23 (independent, CORS_ORIGINS parsing; cancelled in the tracker) and was edited by TEST-03 (complete).
- docker-compose.yml and .env.example: no independent item lists them.
- Downstream TEST-10 reads the `commit` field this feature adds; it is a dependant, not a concurrent item.
