# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `BUILD_COMMIT`-backed `Settings.build_commit` field
- backend/app/services/version_service.py: add `get_build_commit()` with 12-character truncation
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: return `commit` alongside `version`
- backend/tests/unit/test_version_service_unit.py: add build-commit tests
- backend/tests/unit/test_config_unit.py: add `build_commit` resolution tests
- backend/tests/integration/test_version_integration.py: add set, unset and truncated commit tests; update the existing exact-body assertions
- docker-compose.yml: pass `BUILD_COMMIT` through to the backend service
- .env.example: document the `BUILD_COMMIT` key

`backend/app/main.py` is NOT modified: the version router is already registered there on main (TEST-05). The map's main.py serialization warnings against BUG-01, TEST-13 and CHORE-06 therefore do not apply to this build.

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, could run concurrently): all concern `CORS_ORIGINS` parsing in the same `Settings` dataclass; TEST-09 adds a sibling field and helper, so a concurrent build is a textual merge conflict risk, not a behavioural one
- backend/tests/unit/test_config_unit.py may also be modified by FEAT-15, FEAT-19 and FEAT-20 (independent, could run concurrently), when they add CORS_ORIGINS tests
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py and backend/tests/integration/test_version_integration.py may also be modified by FEAT-8 (independent, could run concurrently): it adds a version route like TEST-05's
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py were created by TEST-05 (independent, complete): no concurrent risk, listed because its shared_risks file names them
- docker-compose.yml backend `environment:` block may also be modified by BUG-01 (independent, could run concurrently) if its edge-cache fix adds deployment configuration; low likelihood
