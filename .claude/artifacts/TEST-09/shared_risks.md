# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds the `build_commit` setting read from `BUILD_COMMIT`
- backend/app/services/version_service.py: adds `get_build_commit()` (12-character truncation)
- backend/app/schemas/version.py: adds `commit: str` to `VersionResponse`
- backend/app/routers/version.py: returns `commit` alongside `version`
- backend/Dockerfile: `BUILD_COMMIT` build arg promoted to `ENV`
- docker-compose.yml: backend `build.args` passes `BUILD_COMMIT`
- .env.example: documents the optional `BUILD_COMMIT` key
- backend/tests/unit/test_version_service_unit.py: commit unit tests
- backend/tests/unit/test_config_unit.py: `build_commit` setting unit tests
- backend/tests/integration/test_version_integration.py: commit integration tests, existing assertions updated

`backend/app/main.py` is NOT modified: the version router is already registered there by TEST-05.

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-19 and FEAT-20 (independent, CORS_ORIGINS parsing in the same settings module; additive field, low risk) and by BUG-02 (downstream of TEST-09 per the graph, so not concurrent).
- backend/tests/unit/test_config_unit.py may also be modified by FEAT-15, FEAT-19 and FEAT-20 (independent, CORS_ORIGINS tests in the same file).
- docker-compose.yml may also be modified by BUG-01 (independent, deployed-environment cache fix; its plan is in progress and could touch backend service configuration).
- backend/app/routers/version.py, backend/app/schemas/version.py and backend/app/services/version_service.py may also be modified by FEAT-8 (independent, adds a version route like TEST-05 and TEST-09).
- backend/app/main.py: listed by BUG-01, TEST-13, FEAT-14, FEAT-16 and others; no conflict, because this feature does not touch it.
- TEST-08 (independent, frontend footer): disjoint, no shared file.
