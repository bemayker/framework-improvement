# UAT script, TEST-09: Version endpoint reports the build commit

This feature has no UI. Every check is an HTTP call against the backend container on `http://localhost:8010`, from a terminal at the repository root. Mark each step Pass or Fail.

## Prerequisites

- Docker running.
- `uv` installed (criterion 4).
- Stack built and started with `docker compose up -d --build backend db`, with no `BUILD_COMMIT` exported.
- For criterion 4's integration run: a PostgreSQL reachable on `DATABASE_URL` (see `docs/DEVELOPMENT.md`).

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK` and header `content-type: application/json` | [ ] | [ ] |
| 1.2 | Read the body | Exactly two keys, `version` (for example `"0.1.0"`, the value in `backend/pyproject.toml`) and `commit`, both strings | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | With no `BUILD_COMMIT` exported, run `curl -s http://localhost:8010/api/version` | `"commit":"unknown"` | [ ] | [ ] |
| 2.2 | Rebuild with a value: `BUILD_COMMIT=abc123 docker compose up -d --build backend` | The backend restarts | [ ] | [ ] |
| 2.3 | Run `curl -s http://localhost:8010/api/version` | `"commit":"abc123"` (shorter than 12, so unchanged) | [ ] | [ ] |
| 2.4 | Open `backend/app/routers/version.py` | It calls `get_build_commit()` and contains no commit string literal | [ ] | [ ] |

## Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/openapi.json` and find `components.schemas.VersionResponse` | `properties` has `version` and `commit`, both `"type":"string"`, and `required` lists both | [ ] | [ ] |
| 3.2 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q -k "build_commit or commit" --collect-only` | The collected list includes `test_get_build_commit_returns_env_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_from_environment` and `test_get_version_reports_unknown_commit_when_build_commit_unset` | [ ] | [ ] |

## Criterion 5: a `BUILD_COMMIT` longer than 12 characters returns its first 12

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 5.1 | Rebuild with a full sha: `BUILD_COMMIT=6a8a8182c0ffee1234567890abcdef1234567890 docker compose up -d --build backend` | The backend restarts | [ ] | [ ] |
| 5.2 | Run `curl -s http://localhost:8010/api/version` | `"commit":"6a8a8182c0ff"` (exactly 12 characters) | [ ] | [ ] |
| 5.3 | Rebuild with a blank value: `BUILD_COMMIT="   " docker compose up -d --build backend`, then run `curl -s http://localhost:8010/api/version` | `"commit":"unknown"` | [ ] | [ ] |
| 5.4 | Restore the default: `docker compose up -d --build backend` with `BUILD_COMMIT` unset, then run `curl -s http://localhost:8010/api/version` | `"commit":"unknown"` again | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `version` and `commit` | 1.1 to 1.2 | [ ] Pass [ ] Fail |
| 2. `commit` from `BUILD_COMMIT`, default `"unknown"` | 2.1 to 2.4 | [ ] Pass [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Set and unset paths tested | 4.1 to 4.3 | [ ] Pass [ ] Fail |
| 5. 12-character truncation and blank value | 5.1 to 5.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
