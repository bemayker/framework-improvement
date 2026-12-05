# UAT Script: TEST-09 Version endpoint reports the build commit

Run from the repository root. Mark each step Pass or Fail.

## Prerequisites

- Docker running; the stack built and started with `docker compose up -d --build` (no `BUILD_COMMIT` exported).
- The backend answers on `http://localhost:8010`.
- `uv` installed (Criterion 4). The version tests need no database.

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK`; header `content-type: application/json` present | [ ] | [ ] |
| 1.2 | Read the body | Exactly two keys, e.g. `{"version":"0.1.0","commit":"unknown"}`; `version` matches `[project].version` in `backend/pyproject.toml`; both values are quoted strings | [ ] | [ ] |
| 1.3 | Open `http://localhost:8010/api/version` in a browser tab | The same JSON is shown | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT` (build time, default `"unknown"`), first 12 characters when longer

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `docker compose build backend`, `docker compose up -d backend`, then `curl http://localhost:8010/api/version` | `commit` is `"unknown"` | [ ] | [ ] |
| 2.2 | Run `BUILD_COMMIT=4c9353034c00befc2248253cd0a797b6b10e7dbb docker compose build backend`, `docker compose up -d backend`, then `curl http://localhost:8010/api/version` | `commit` is `"4c9353034c00"`, not the full 40 characters | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=abc1234 docker compose build backend`, `docker compose up -d backend`, then `curl http://localhost:8010/api/version` | `commit` is `"abc1234"` (shorter values unchanged) | [ ] | [ ] |
| 2.4 | Run `BUILD_COMMIT="   " docker compose build backend`, `docker compose up -d backend`, then `curl http://localhost:8010/api/version` | `commit` is `"unknown"` (blank counts as unset) | [ ] | [ ] |
| 2.5 | Open `backend/app/routers/version.py` | No commit string literal; the value comes from `get_build_commit()` in `backend/app/services/version_service.py`, which reads `BUILD_COMMIT` through `backend/app/core/config.py` | [ ] | [ ] |
| 2.6 | Rebuild once more without `BUILD_COMMIT` (`docker compose build backend`, `docker compose up -d backend`) | The stack is left reporting `"unknown"` | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Open `http://localhost:8010/docs` in a browser | Swagger UI lists `GET /api/version` | [ ] | [ ] |
| 3.2 | Expand `GET /api/version` and look at the 200 response | Schema is `VersionResponse` with `version` (string) and `commit` (string), both required | [ ] | [ ] |
| 3.3 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 4.2 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 4.3 | Open `backend/tests/unit/test_version_service_unit.py` and `backend/tests/integration/test_version_integration.py` | Unset-path tests (`test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_unknown_commit_when_build_commit_unset`) and set-path tests (`test_get_build_commit_truncates_to_first_12_characters`, `test_get_version_reports_first_12_characters_of_build_commit`) are present | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. 200 with `version` and `commit` | 1.1 to 1.3 | [ ] Pass  [ ] Fail |
| 2. `commit` from `BUILD_COMMIT` | 2.1 to 2.6 | [ ] Pass  [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.3 | [ ] Pass  [ ] Fail |
| 4. Tests cover set and unset paths | 4.1 to 4.3 | [ ] Pass  [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass  [ ] Fail
