# UAT script, TEST-09: Version endpoint reports the build commit

This feature has no UI: every criterion is verified through HTTP and the test suite. Run the commands from the repository root with the backend on the host at port 8010 unless stated.

## Prerequisites

- Docker and Docker Compose are installed.
- The stack is up: `docker compose up -d --build`.
- `BUILD_COMMIT` is not set in your shell or `.env`.
- For Criterion 4: a PostgreSQL database reachable at `DATABASE_URL` (see `docs/DEVELOPMENT.md`), and `uv` installed.

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/version` | The status line reads `HTTP/1.1 200 OK` and the body is `{"version":"0.1.0","commit":"unknown"}` (the version is whatever `backend/pyproject.toml` `[project].version` says) | [ ] | [ ] |
| 1.2 | Open `http://localhost:8010/api/version` in a browser | The same JSON is shown, with exactly the two keys `version` and `commit` | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer

Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend` | The backend container is recreated | [ ] | [ ] |
| 2.2 | Run `curl -s http://localhost:8010/api/version` | `commit` is `abc1234` | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=1b2117a2a35e0a2cafb6223fdbed8c26b06a9673 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `1b2117a2a35e` (the first 12 characters only) | [ ] | [ ] |
| 2.4 | Run `docker compose up -d backend` with `BUILD_COMMIT` unset, then `curl -s http://localhost:8010/api/version` | `commit` is `unknown` again | [ ] | [ ] |
| 2.5 | Open `backend/app/routers/version.py` | It contains no literal commit value; it calls `get_build_commit()` | [ ] | [ ] |

## Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`

Prerequisite: the stack is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` | The `GET /api/version` operation's 200 response shows the schema `VersionResponse` | [ ] | [ ] |
| 3.2 | Expand `VersionResponse` under Schemas | It lists `version` (string, required) and `commit` (string, required) | [ ] | [ ] |
| 3.3 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` | The run passes: the summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` (adjust the port to your database) | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 4.3 | Read the test names in those files | `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset` are present | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `version` and `commit` | 1.1 to 1.2 | | |
| 2. `commit` from `BUILD_COMMIT`, default `unknown`, 12-character cap | 2.1 to 2.5 | | |
| 3. Pydantic schema in `backend/app/schemas/` | 3.1 to 3.3 | | |
| 4. Tests cover set and unset paths | 4.1 to 4.3 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
