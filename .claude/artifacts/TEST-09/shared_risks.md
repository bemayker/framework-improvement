# Shared Risk Analysis, TEST-09

## Files this feature will create
- e2e/uat/scenarios/TEST-09_version_build_commit.feature
- e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md
- .claude/artifacts/TEST-09/uat_script.md

## Existing files this feature will modify
- backend/app/core/config.py: adds the BUILD_COMMIT setting (build_commit field and its reader)
- backend/app/services/version_service.py: adds get_build_commit()
- backend/app/schemas/version.py: adds commit to VersionResponse
- backend/app/routers/version.py: passes commit into the response
- backend/Dockerfile: BUILD_COMMIT build arg promoted to an env var
- docker-compose.yml: backend build arg BUILD_COMMIT
- .env.example: optional BUILD_COMMIT line
- backend/tests/unit/test_config_unit.py: build_commit tests
- backend/tests/unit/test_version_service_unit.py: get_build_commit tests
- backend/tests/integration/test_version_integration.py: commit assertions and new tests
- docs/DEVELOPMENT.md: BUILD_COMMIT documentation

backend/app/main.py is NOT modified: the version router is already registered there (TEST-05).

## Potential conflicts with other independent features
- backend/app/main.py: no conflict with BUG-01, TEST-13 or CHORE-06; this feature does not touch main.py, so the map's main.py serialization note for TEST-09 does not apply to this plan.
- backend/app/core/config.py may also be modified by FEAT-15, FEAT-17, FEAT-19 and FEAT-20 (independent, could run concurrently): they edit CORS_ORIGINS parsing in the same module; this feature adds a separate field, so the conflict is textual (adjacent lines), not semantic.
- backend/app/routers/version.py, backend/app/schemas/version.py and backend/tests/integration/test_version_integration.py may also be modified by FEAT-8 (independent, could run concurrently): it adds a version route like TEST-05 and TEST-09.
- docker-compose.yml may also be modified by any item that rewrites the backend service block; none of the neighbours list it.
