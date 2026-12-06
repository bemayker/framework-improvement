# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit`
- backend/app/services/version_service.py: adds `get_build_commit()` (first 12 characters)
- backend/app/schemas/version.py: adds `commit: str` to `VersionResponse`
- backend/app/routers/version.py: response carries `commit`
- backend/Dockerfile: `BUILD_COMMIT` build arg promoted to an env var
- docker-compose.yml: `BUILD_COMMIT` build arg on the backend service
- .env.example: documented `BUILD_COMMIT` entry
- backend/tests/unit/test_config_unit.py: build_commit resolution tests
- backend/tests/unit/test_version_service_unit.py: get_build_commit tests
- backend/tests/integration/test_version_integration.py: body now includes `commit`; set and unset tests

`backend/app/main.py` is NOT modified: the version router is already registered on main (TEST-05).

## Potential conflicts with other independent features
- backend/app/core/config.py may also be modified by BUG-01 (independent, could run concurrently) only if its fix adds a setting; its map row names server_time.py and main.py, so no overlap is expected. Also by the CORS_ORIGINS verify items FEAT-15, FEAT-17, FEAT-19, FEAT-20, FEAT-22 and FEAT-23 (all cancelled in the tracker, so no live conflict).
- backend/app/main.py: no conflict from this item. The map row's warning that TEST-09 and BUG-01 both register a router in main.py does not apply to this plan; the scheduler need not serialize TEST-09 behind BUG-01 on that file.
- backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py may also be modified by FEAT-8 (independent, adds a version route like TEST-05; no status in the map, verify item) and were last produced by TEST-05 (complete). Serialize with FEAT-8 if it is ever scheduled concurrently.
- docker-compose.yml and backend/Dockerfile: no independent item's listed files include them (TEST-03 and TEST-02 lists do not); no conflict expected.
- backend/tests/unit/test_config_unit.py: no independent item lists it; no conflict expected.
