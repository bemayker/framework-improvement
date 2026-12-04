# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `Settings.build_commit` read from `BUILD_COMMIT`
- backend/app/services/version_service.py: adds `get_build_commit()` with the 12-character cap
- backend/app/schemas/version.py: adds `commit: str` to `VersionResponse`
- backend/app/routers/version.py: passes `commit` into the response
- docker-compose.yml: backend environment gains `BUILD_COMMIT`
- .env.example: documents `BUILD_COMMIT`
- backend/tests/unit/test_version_service_unit.py: new commit tests
- backend/tests/unit/test_config_unit.py: new settings tests
- backend/tests/integration/test_version_integration.py: body assertions include `commit`; new set, unset, truncation and schema tests

`backend/app/main.py` is NOT modified: the version router is already registered there (TEST-05).

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20 and BUG-02 (CORS_ORIGINS parsing in the same module; independent, could run concurrently). TEST-09 adds a separate field and helper, so a textual conflict is likely only on adjacent lines.
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py and backend/tests/integration/test_version_integration.py may also be modified by FEAT-8 (adds a version route like TEST-05 and TEST-09; independent, could run concurrently).
- backend/app/schemas/version.py, backend/app/routers/version.py and the version tests were created by TEST-05 (complete); its `{"version": ...}` exact-body assertions change here.
- docker-compose.yml backend `environment` may also be modified by BUG-02 (CORS handling; independent, could run concurrently); a same-block edit is plausible.
- No conflict on backend/app/main.py with BUG-01, CHORE-06, TEST-13 or the FEAT-* router items: TEST-09 does not edit it.
