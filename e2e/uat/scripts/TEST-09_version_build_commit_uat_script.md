# UAT Script: TEST-09 Version endpoint reports the build commit

None of these criteria is verifiable through the UI (backend only; the footer display is TEST-10). Each block gives the observable HTTP check, run from a terminal against the backend on port 8010.

## Prerequisites
- Repository root, Docker running, stack started with `docker compose up -d --build` (no `BUILD_COMMIT` exported).
- `uv` installed (Criterion 4).

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
1. [ ] Run `curl -i http://localhost:8010/api/version`. Expected: `HTTP/1.1 200 OK` and body `{"version":"0.1.0","commit":"unknown"}` (version is `backend/pyproject.toml` `[project].version`). Pass / Fail
2. [ ] Open `http://localhost:8010/api/version` in a browser. Expected: the same JSON with exactly the keys `version` and `commit`, both strings. Pass / Fail

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters of a longer value
1. [ ] Run `BUILD_COMMIT=2c7227c4a76220bf1566a3c23c4d3adebab8f464 docker compose up -d backend`. Expected: backend container recreated. Pass / Fail
2. [ ] Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `2c7227c4a762`. Pass / Fail
3. [ ] Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `abc1234`. Pass / Fail
4. [ ] Run `docker compose up -d backend` with `BUILD_COMMIT` not exported, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `unknown`. Pass / Fail
5. [ ] Open `backend/app/routers/version.py`. Expected: no commit string literal; the value comes from `get_build_commit()`. Pass / Fail

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
1. [ ] Open `http://localhost:8010/docs`. Expected: `GET /api/version` shows the response schema `VersionResponse`. Pass / Fail
2. [ ] Expand `VersionResponse` under Schemas. Expected: `version` (string, required) and `commit` (string, required). Pass / Fail
3. [ ] Open `backend/app/schemas/version.py`. Expected: `VersionResponse` declares `version: str` and `commit: str`. Pass / Fail

## Criterion 4: unit and integration tests cover the set and unset commit paths
Extra prerequisite: a PostgreSQL reachable through `DATABASE_URL` (`docker compose up -d db` exposes it on port 5442).
1. [ ] Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py`. Expected: the summary line reports no failed or errored test and the command exits 0. Pass / Fail
2. [ ] Read the test names in those files. Expected: `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_commit_from_build_commit_env` and `test_get_version_reports_unknown_commit_when_build_commit_unset` are present. Pass / Fail

## Summary
| Criterion | Steps | Passed | Failed | Notes |
|---|---|---|---|---|
| 1 | 2 | | | |
| 2 | 5 | | | |
| 3 | 3 | | | |
| 4 | 2 | | | |

Tester: ____________  Date: ____________  Overall: Pass / Fail
