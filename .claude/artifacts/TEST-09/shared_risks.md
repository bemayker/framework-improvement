# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds `Settings.build_commit` read from `BUILD_COMMIT` (default `unknown`)
- backend/app/services/version_service.py: adds `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- backend/app/schemas/version.py: adds `VersionResponse.commit`
- backend/app/routers/version.py: response includes `commit`
- backend/tests/unit/test_version_service_unit.py: build-commit unit tests
- backend/tests/unit/test_config_unit.py: `build_commit` settings tests
- backend/tests/integration/test_version_integration.py: body assertions gain `commit`; set, unset and OpenAPI tests
- docker-compose.yml: backend `environment:` passes `BUILD_COMMIT`
- .env.example: documents `BUILD_COMMIT`
- README.md: one sentence on `BUILD_COMMIT` under Running the project

Not modified: backend/app/main.py. The version router already exists (TEST-05) and is already registered in `create_app()`, so the map's "registers a router in backend/app/main.py" note does not apply to this plan.

## Potential conflicts with other independent features
- backend/app/main.py: NOT in this plan, so the map's serialization note against BUG-01 (server_time router registration), TEST-13 and CHORE-06 no longer applies on main.py.
- backend/app/core/config.py may also be modified by BUG-01 (independent, could run concurrently): the map's BUG-01 row names core/config.py in the version slice it lists; a BUG-01 edit there (e.g. a cache setting) would conflict textually with the new `build_commit` field. Serialize if BUG-01's File Manifest lists core/config.py.
- backend/app/routers/version.py, backend/app/services/version_service.py, backend/app/schemas/version.py may also be modified by FEAT-8 (independent, adds a version route like TEST-05 and TEST-09) and TEST-05 (complete, owns the files): serialize with FEAT-8 if it is scheduled.
- docker-compose.yml and .env.example may also be modified by any item that adds a backend environment key (BUG-01 if it adds cache configuration); serialize if both manifests list them.
- README.md may also be modified by any concurrent item's [Docs] step; low risk, append-only sentence.
