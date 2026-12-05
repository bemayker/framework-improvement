# Shared Risk Analysis, TEST-09

## Files this feature will create
- backend/tests/unit/test_version_schema_unit.py
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: add `build_commit` setting read from `BUILD_COMMIT` (default `unknown`)
- backend/app/services/version_service.py: add `get_build_commit()` (first 12 characters)
- backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- backend/app/routers/version.py: return `commit` alongside `version`
- backend/tests/unit/test_config_unit.py: `build_commit` tests
- backend/tests/unit/test_version_service_unit.py: `get_build_commit()` tests
- backend/tests/integration/test_version_integration.py: body now includes `commit`; set, unset and truncation tests
- docker-compose.yml: backend service passes `BUILD_COMMIT`
- .env.example: document `BUILD_COMMIT`
- docs/DEVELOPMENT.md: document `BUILD_COMMIT`

`backend/app/main.py` is NOT modified: the version router is already registered there by TEST-05.

## Potential conflicts with other independent features
- backend/app/main.py: no conflict. BUG-01 (independent, planned concurrently) registers a `server_time` router in main.py; TEST-09 does not touch main.py, so the map's "serialize when both File Manifests list main.py" condition does not trigger. Likewise TEST-13, FEAT-14 and CHORE-06's main.py edits do not overlap.
- backend/app/core/config.py may also be modified by BUG-02 and FEAT-15, FEAT-17, FEAT-19, FEAT-20, FEAT-22, FEAT-23 (independent; CORS_ORIGINS parsing). TEST-09 adds a separate field and helper, so the edit is textually adjacent but semantically disjoint; serialize with BUG-02 if both are in flight to avoid a merge conflict (the FEAT-1x/2x rows are cancelled).
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py, backend/tests/unit/test_version_service_unit.py, backend/tests/integration/test_version_integration.py may also be modified by TEST-05 (independent, complete: it created them) and FEAT-8 (independent, adds a version route like TEST-05 and TEST-09); serialize with FEAT-8 if it is run.
- docker-compose.yml: may also be modified by BUG-02 (CORS_ORIGINS wiring in the backend service environment, plausibly); serialize if run concurrently.
- docs/DEVELOPMENT.md may also be modified by TEST-03 (independent, complete); no live conflict.
