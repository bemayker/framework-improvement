# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds the `build_commit` setting read from `BUILD_COMMIT` (default "unknown")
- backend/app/services/version_service.py: adds `get_build_commit()` (12-character truncation)
- backend/app/schemas/version.py: adds `commit: str` to `VersionResponse`
- backend/app/routers/version.py: returns the commit in the response
- backend/Dockerfile: `BUILD_COMMIT` build argument copied into the environment
- docker-compose.yml: `backend.build.args.BUILD_COMMIT`
- .env.example: documents `BUILD_COMMIT`
- backend/tests/unit/test_config_unit.py: `BUILD_COMMIT` settings cases
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` cases
- backend/tests/integration/test_version_integration.py: two-field body, set and unset commit, OpenAPI schema
- docs/DEVELOPMENT.md: note on `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered there (TEST-05), so the main.py overlap the feature map records with BUG-01, TEST-13 and CHORE-06 does not materialise.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/schemas/version.py and backend/app/services/version_service.py may also be modified by FEAT-8 (independent, not complete; adds a GET /api/version route like TEST-05 and TEST-09, could run concurrently)
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent; CORS_ORIGINS parsing; all cancelled in the tracker, so only a risk if reopened)
- backend/app/core/config.py and docs/DEVELOPMENT.md were also modified by TEST-03 (independent, complete; no concurrent risk)
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py were created by TEST-05 (independent, complete; no concurrent risk)
- backend/app/core/config.py may be edited by BUG-01 if its edge-cache fix adds a setting (independent, not complete; the map lists only server_time.py and main.py for it, so this is a plausible rather than a listed overlap)
