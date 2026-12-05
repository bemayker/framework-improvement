# UAT Script: TEST-09 Version endpoint reports the build commit

This item has no UI. Every criterion is checked against the running backend on `http://localhost:8010` with `curl` or the browser address bar, or by running the named tests.

## Prerequisites

- The stack is running from the repo root: `docker compose up -d --build`.
- `BUILD_COMMIT` is not set in your shell or `.env`.
- For Criterion 4, a Postgres reachable through `DATABASE_URL` (see `.env.example`).

## Criterion 1: `GET /api/version` returns 200 with version and commit strings

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8010/api/version` | Prints `200` | [ ] | [ ] |
| 1.2 | Run `curl -s http://localhost:8010/api/version` | Prints `{"version":"0.1.0","commit":"unknown"}`; both values are strings | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer

Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` from the repo root | The backend container is recreated | [ ] | [ ] |
| 2.2 | Run `curl -s http://localhost:8010/api/version` | Prints `{"version":"0.1.0","commit":"0123456789ab"}` (the first 12 of the 40 characters) | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `abc1234`, unchanged | [ ] | [ ] |
| 2.4 | Run `BUILD_COMMIT="   " docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `unknown` (blank counts as unset) | [ ] | [ ] |
| 2.5 | Open `backend/app/routers/version.py` | It contains no commit string literal; the value comes from `get_build_commit()` | [ ] | [ ] |
| 2.6 | Run `docker compose up -d backend` with `BUILD_COMMIT` unset to restore the default | The backend is recreated and `curl -s http://localhost:8010/api/version` reports `unknown` again | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisite: the stack is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response shows schema `VersionResponse` with required string fields `version` and `commit` | [ ] | [ ] |
| 3.2 | Open `backend/app/schemas/version.py` | `VersionResponse` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 4.2 | Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 4.3 | Re-run either command with `-v` and look for `test_get_version_returns_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_build_commit_unset` | Both ran and passed | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with version and commit | 1.1 to 1.2 | [ ] Pass  [ ] Fail |
| 2. Commit source, default and 12-character rule | 2.1 to 2.6 | [ ] Pass  [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass  [ ] Fail |
| 4. Set and unset paths tested | 4.1 to 4.3 | [ ] Pass  [ ] Fail |

Tester: ______________  Date: ______________
