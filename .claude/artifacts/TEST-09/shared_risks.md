# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add the `build_commit` setting read per call from `BUILD_COMMIT` (default `"unknown"`)
- backend/app/services/version_service.py: add `get_build_commit()` with the 12-character cut
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: return `commit` alongside `version`
- backend/Dockerfile: `ARG BUILD_COMMIT` exported as `ENV BUILD_COMMIT`
- docker-compose.yml: backend build arg `BUILD_COMMIT`
- .env.example: document `BUILD_COMMIT`
- backend/tests/unit/test_config_unit.py: build_commit setting tests
- backend/tests/unit/test_version_service_unit.py: get_build_commit tests
- backend/tests/integration/test_version_integration.py: new body shape, set/unset/over-length/schema tests

**Not modified: `backend/app/main.py`.** The version router is already registered there (`app.include_router(version_router)`), so TEST-09 adds no router and no registration. The map row's warning that TEST-09 "registers a router in backend/app/main.py" does not hold for this plan.

## Potential conflicts with other independent features
- backend/app/main.py: BUG-01 (independent, planning concurrently) registers a server_time router there; TEST-09 does not touch main.py, so there is no overlap on it and no need to serialize on that file.
- backend/app/core/config.py may also be modified by BUG-01 (independent) if its edge-cache fix adds a setting; and by FEAT-15, FEAT-17, FEAT-19, FEAT-20 (CORS_ORIGINS parsing; all cancelled in the tracker). TEST-09 adds a new field and helper only and leaves the CORS code untouched; a concurrent edit is a textual-merge risk, not a semantic one.
- backend/app/core/config.py, backend/app/main.py: TEST-03 and TEST-05 list them in their trees but are complete.
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py, backend/tests/unit/test_version_service_unit.py, backend/tests/integration/test_version_integration.py: TEST-05 (complete) created them; FEAT-8 (independent, a version route like TEST-05 and TEST-09, not yet planned) would also edit them — serialize if run concurrently.
- docker-compose.yml, backend/Dockerfile, .env.example: no independent item lists them; a handover rebuild rewrites only CORS_ORIGINS in docker-compose.yml, which TEST-09 leaves unchanged.
