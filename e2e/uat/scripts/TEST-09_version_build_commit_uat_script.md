# UAT Script: TEST-09 Version endpoint reports the build commit

None of the criteria is visible in the UI: each block verifies the HTTP response of the running backend at `http://localhost:8010` with curl from a terminal at the repository root.

## Prerequisites
- Stack running: `docker compose up -d --build` from the repository root, with no `BUILD_COMMIT` in the shell or `.env`.
- For Criterion 4: a PostgreSQL instance reachable through `DATABASE_URL` (see `.env.example`).

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
1. [ ] Run `curl -i http://localhost:8010/api/version`. Expected: `HTTP/1.1 200 OK` and body `{"version":"0.1.0","commit":"unknown"}` (the version is `[project].version` in `backend/pyproject.toml`). Pass / Fail
2. [ ] Check the body. Expected: exactly two keys, `version` and `commit`, both strings. Pass / Fail

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`
1. [ ] Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `unknown`. Pass / Fail
2. [ ] Run `BUILD_COMMIT=abc1234 docker compose up -d backend`. Expected: backend container is recreated. Pass / Fail
3. [ ] Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `abc1234`. Pass / Fail
4. [ ] Open `backend/app/routers/version.py`. Expected: no commit string literal; the value comes from `get_build_commit()`. Pass / Fail
5. [ ] Run `BUILD_COMMIT= docker compose up -d backend`, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `unknown`. Pass / Fail

## Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
1. [ ] Open `http://localhost:8010/docs` and expand `GET /api/version`. Expected: the 200 response shows `VersionResponse` with `version` (string) and `commit` (string). Pass / Fail
2. [ ] Open `backend/app/schemas/version.py`. Expected: `VersionResponse(BaseModel)` declares `version: str` and `commit: str`. Pass / Fail

## Criterion 4: unit and integration tests cover the set and unset commit paths
1. [ ] Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py`. Expected: the summary line reports no failed or errored test and the command exits 0. Pass / Fail
2. [ ] Run `uv run --directory backend pytest -q --collect-only tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py`. Expected: the list includes `test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset`. Pass / Fail

## Criterion 5: a `BUILD_COMMIT` longer than 12 characters returns its first 12
1. [ ] Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend`. Expected: backend container is recreated. Pass / Fail
2. [ ] Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `0123456789ab` (12 characters). Pass / Fail
3. [ ] Run `BUILD_COMMIT=0123456789ab docker compose up -d backend`, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `0123456789ab`, unchanged. Pass / Fail
4. [ ] Run `BUILD_COMMIT= docker compose up -d backend`. Expected: container returns to the default and `commit` reads `unknown`. Pass / Fail

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with version and commit | 2 | | |
| 2. commit from BUILD_COMMIT, default unknown | 5 | | |
| 3. Pydantic schema | 2 | | |
| 4. set and unset paths tested | 2 | | |
| 5. first 12 characters | 4 | | |

Tester: ____________  Date: ____________  Overall: Pass / Fail
