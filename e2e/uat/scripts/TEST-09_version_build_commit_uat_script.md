# UAT Script: TEST-09 Version endpoint reports the build commit

This feature has no UI: every check is a terminal command against the running backend, run from the repository root.

## Prerequisites

- Backend installed: `uv sync --directory backend`.
- Port 8010 is free and no `BUILD_COMMIT` is exported in the shell.
- A PostgreSQL instance reachable through `DATABASE_URL` for Criterion 4's integration run (the CLAUDE.md Backing Services recipe).
- A warning that DATABASE_URL is not set when starting the server is expected and harmless.

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | Log ends with `Uvicorn running on http://127.0.0.1:8010` | [ ] | [ ] |
| 1.2 | In a second terminal run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK`; body `{"version":"0.1.0","commit":"unknown"}` (`version` is `[project].version` of `backend/pyproject.toml`) | [ ] | [ ] |
| 1.3 | Stop the server with Ctrl+C | The process exits | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer

Prerequisite: server stopped.

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | Server starts on port 8010 | [ ] | [ ] |
| 2.2 | Run `curl -s http://localhost:8010/api/version` | Body `{"version":"0.1.0","commit":"0123456789ab"}`: the first 12 characters, not the whole sha | [ ] | [ ] |
| 2.3 | Stop the server, restart with `BUILD_COMMIT=abc1234` in front of the same command, repeat the curl | `commit` is `abc1234`, unchanged (shorter than 12) | [ ] | [ ] |
| 2.4 | Stop the server, restart with `BUILD_COMMIT=` (empty) in front of the same command, repeat the curl | `commit` is `unknown` | [ ] | [ ] |
| 2.5 | Run `grep -n BUILD_COMMIT backend/app/routers/version.py` | No output: the router names no commit value; the variable is read only in `backend/app/core/config.py` | [ ] | [ ] |
| 2.6 | Optional, with Docker: `BUILD_COMMIT=fedcba9876543210fedcba9876543210fedcba98 docker compose build backend`, then `docker compose up -d backend`, then `curl -s http://localhost:8010/api/version`; afterwards `docker compose down` | `commit` is `fedcba987654` | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisite: the server from Criterion 1 running with no `BUILD_COMMIT`.

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Open `http://localhost:8010/docs` in a browser | Swagger UI lists `GET /api/version` | [ ] | [ ] |
| 3.2 | Expand `GET /api/version` and open the 200 response schema | It is `VersionResponse` with `version` (string, required) and `commit` (string, required) | [ ] | [ ] |
| 3.3 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py` | The run passes: summary line reports no failed or errored test; exit code 0 | [ ] | [ ] |
| 4.2 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The run passes: no failed or errored test on the summary line; exit code 0 | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -v -k "build_commit or commit"` | Collected names include `test_get_build_commit_returns_configured_commit_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_first_12_characters_of_build_commit` and `test_get_version_reports_unknown_commit_when_build_commit_unset`; the run passes | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. 200 with version and commit | 1.1 to 1.3 | [ ] Pass  [ ] Fail |
| 2. BUILD_COMMIT source, default, truncation | 2.1 to 2.6 | [ ] Pass  [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.3 | [ ] Pass  [ ] Fail |
| 4. Set and unset paths tested | 4.1 to 4.3 | [ ] Pass  [ ] Fail |

Tester: ________  Date: ________  Overall: [ ] Pass  [ ] Fail
