# Refactor report: TEST-09

Result: 1 improvements applied (10 files examined)

Files examined: backend/Dockerfile, docker-compose.yml, .env.example, backend/app/core/config.py, backend/app/routers/version.py, backend/app/schemas/version.py, backend/app/services/version_service.py, backend/tests/integration/test_version_integration.py, backend/tests/unit/test_config_unit.py, backend/tests/unit/test_version_service_unit.py.

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | backend/Dockerfile, docker-compose.yml | The BUILD_COMMIT default "unknown" was defined three times (config.py, Dockerfile ARG, compose fallback); the non-blank container values meant config.py's default never applied (review RECOMMENDED 1) | DRY violations | RECOMMENDED | `ARG BUILD_COMMIT` without default and `${BUILD_COMMIT:-}` in compose, so blank falls through to config.py. Applied; no file created |

Tests after the change: unit and integration, 66 passed, 0 failed, 0 skipped (real Postgres).

Not applied (known improvements, outside this gate): README.md:20 unplanned edit; stale docstring in backend/tests/unit/test_config_unit.py.
