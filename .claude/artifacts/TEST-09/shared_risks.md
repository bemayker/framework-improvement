# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `BUILD_COMMIT` read into `Settings.build_commit`
- backend/app/services/version_service.py: adds `get_build_commit()` with the 12-character rule
- backend/app/schemas/version.py: adds `commit: str` to `VersionResponse`
- backend/app/routers/version.py: passes `commit` into the response
- backend/Dockerfile: `ARG BUILD_COMMIT` and `ENV BUILD_COMMIT`
- docker-compose.yml: backend build arg `BUILD_COMMIT`
- .env.example: optional `BUILD_COMMIT` entry
- backend/tests/unit/test_config_unit.py: build_commit tests
- backend/tests/unit/test_version_service_unit.py: get_build_commit tests
- backend/tests/integration/test_version_integration.py: commit in body, set and unset tests
- docs/DEVELOPMENT.md: BUILD_COMMIT paragraph

backend/app/main.py is NOT modified: the version router is already registered there (TEST-05). The feature-map note that TEST-09 registers a router in main.py does not hold against the current code.

## Potential conflicts with other independent features
- backend/app/main.py: no conflict from TEST-09. BUG-01, CHORE-06, TEST-13, FEAT-14 and the other router-registering items need not be serialized against TEST-09 on main.py.
- backend/app/core/config.py may also be modified by BUG-01 (independent, could run concurrently): its map row lists config.py in the version slice it expects TEST-09 to touch; BUG-01's own shared_risks lists no files, so the overlap is only plausible. Low risk: TEST-09 adds a separate field and helper.
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19, FEAT-20 and FEAT-23 (independent, could run concurrently): all concern CORS_ORIGINS parsing in the same module (diagnose-only, no code change expected).
- backend/app/routers/version.py, backend/app/services/version_service.py and backend/app/schemas/version.py may also be modified by FEAT-8 (independent, could run concurrently): it adds a GET /api/version route like TEST-05 and TEST-09. Serialize.
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py were also modified by TEST-05 (independent, complete): no concurrent risk.
- docs/DEVELOPMENT.md and backend/app/core/config.py were also modified by TEST-03 (independent, complete): no concurrent risk.
- docker-compose.yml, backend/Dockerfile and .env.example: no independent item lists them.
