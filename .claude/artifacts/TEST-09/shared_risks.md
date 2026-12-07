# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read from `BUILD_COMMIT` (default `unknown`)
- backend/app/services/version_service.py: add `get_build_commit()` with 12-character truncation
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: fill `commit` in the response
- backend/tests/unit/test_config_unit.py: `build_commit` setting tests
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/integration/test_version_integration.py: two-key body assertions, set and unset commit tests
- docker-compose.yml: pass `BUILD_COMMIT` to the backend service
- .env.example: document `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered on main, so the map row's main.py serialization warnings (TEST-13, BUG-01, CHORE-06, FEAT-1) do not apply to this plan.

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by TEST-03 (independent, could run concurrently; complete on main), and by FEAT-15, FEAT-17, FEAT-19, FEAT-20 and FEAT-23 (CORS_ORIGINS parsing, cancelled, not graph nodes)
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, complete on main) and FEAT-8 (adds a version route, not yet built; serialize if run concurrently)
- docker-compose.yml and .env.example: no independent item lists them.
- Downstream, not independent: TEST-10 (footer shows the build commit) consumes the `commit` field this item adds.
