# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `build_commit`, read per call from `BUILD_COMMIT`
- backend/app/services/version_service.py: adds `get_build_commit()` (strip, blank to "unknown", first 12 characters)
- backend/app/schemas/version.py: `VersionResponse` gains `commit: str`
- backend/app/routers/version.py: response includes `commit`
- backend/Dockerfile: `ARG BUILD_COMMIT` promoted to `ENV BUILD_COMMIT`
- docker-compose.yml: backend build arg `BUILD_COMMIT`
- .env.example: documents optional `BUILD_COMMIT`
- backend/tests/unit/test_version_service_unit.py: commit unit tests
- backend/tests/unit/test_config_unit.py: settings unit tests for `build_commit`
- backend/tests/integration/test_version_integration.py: exact-body assertions gain `commit`; set and unset commit tests

`backend/app/main.py` is NOT modified: the version router is already registered there (TEST-05). The feature map's main.py warnings against BUG-01, TEST-13, CHORE-06 and the other router-registering items therefore do not apply to this plan.

## Potential conflicts with other independent features
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py may also be modified by FEAT-8 (independent, could run concurrently; "GET /api/version returns a JSON version", adds a version route like TEST-05 and TEST-09; it lists no files of its own, so the overlap is inferred from its row)
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20, FEAT-22, FEAT-23 (independent; all change CORS_ORIGINS parsing in config.py; all cancelled in the tracker as of 2026-12-05, so low risk; a different field than this plan's)
- backend/tests/unit/test_config_unit.py may also be modified by the same CORS_ORIGINS items above (cancelled)
- docker-compose.yml and backend/Dockerfile: no independent item lists them; the handover rebuild reads docker-compose.yml, so a malformed build arg would surface there
