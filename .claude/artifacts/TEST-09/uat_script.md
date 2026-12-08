# UAT Script: TEST-09 Version endpoint reports the build commit

This feature has no UI. Every criterion is verified against the HTTP API and the test suite, from a terminal at the repository root.

## Prerequisites

- Docker running; `.env` copied from `.env.example`; port 8010 free.
- uv installed (Criterion 4; no database is needed for those test files).
- `BUILD_COMMIT` is read by the backend container through `docker-compose.yml` (`BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`).

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings

1. Run `docker compose up -d --build backend` -> the `backend` (and `db`) containers report started.
   - [ ] Pass  [ ] Fail
2. Run `curl -s -i http://localhost:8010/api/version` -> the status line is `HTTP/1.1 200 OK`, the body is `{"version":"0.1.0","commit":"unknown"}` (both values strings; `unknown` because `BUILD_COMMIT` is not set yet).
   - [ ] Pass  [ ] Fail

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer

Prerequisite: the stack from Criterion 1 is up.

1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` -> the backend container is recreated.
   - [ ] Pass  [ ] Fail
2. Run `curl -s http://localhost:8010/api/version` -> body is `{"version":"0.1.0","commit":"0123456789ab"}` (the first 12 of the 40-character sha).
   - [ ] Pass  [ ] Fail
3. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` -> `commit` is `abc1234` (shorter than 12, unchanged).
   - [ ] Pass  [ ] Fail
4. Run `BUILD_COMMIT= docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` -> `commit` is `unknown`.
   - [ ] Pass  [ ] Fail
5. Open `backend/app/routers/version.py` -> no commit string literal appears; the value comes from `get_build_commit()`.
   - [ ] Pass  [ ] Fail

## Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisite: the backend is up.

1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` -> the 200 response schema is `VersionResponse` with `version` (string) and `commit` (string).
   - [ ] Pass  [ ] Fail
2. Open `backend/app/schemas/version.py` -> `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.
   - [ ] Pass  [ ] Fail

## Criterion 4: Unit and integration tests cover the set and unset commit paths

1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` -> the summary line reports no failed or errored test and the command exits 0.
   - [ ] Pass  [ ] Fail
2. Run `uv run --directory backend pytest -q -k build_commit` -> the selected tests include the set and unset cases (`test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset`), the summary reports no failed or errored test, and the command exits 0.
   - [ ] Pass  [ ] Fail

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `version` and `commit` | 2 | | |
| 2. `commit` from `BUILD_COMMIT`, default unknown, first 12 | 5 | | |
| 3. Pydantic schema in `backend/app/schemas/` | 2 | | |
| 4. Tests cover set and unset paths | 2 | | |

Overall result: [ ] Pass  [ ] Fail

Tester: ______________  Date: ______________
