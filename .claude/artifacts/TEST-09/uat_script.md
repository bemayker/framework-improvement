# UAT Script: TEST-09 Version endpoint reports the build commit

No criterion has a UI: this item is backend only, so every step is verified through the HTTP API with `curl` and through the test runner.

## Prerequisites

- Repository checked out locally, on branch `feature/TEST-09-version-build-commit` (or, once merged, on `main`).
- `uv` installed, backend dependencies synced (`uv sync --directory backend`).
- A terminal at the repository root, plus a second terminal with `curl`.
- Host port `8010` free.
- No root `.env` is needed. A `DATABASE_URL` warning at server start is expected and harmless.
- Criterion 4 only: a PostgreSQL instance reachable per `CLAUDE.md` Backing Services, with `DATABASE_URL` exported (the integration suite's conftest needs it).

## Steps

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In terminal 1 run `BUILD_COMMIT=abc1234 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | The log ends with `Uvicorn running on http://127.0.0.1:8010` | [ ] Pass [ ] Fail |
| 2 | In terminal 2 run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK`, header `content-type: application/json`, body `{"version":"0.1.0","commit":"abc1234"}` (the version is whatever `backend/pyproject.toml` `[project].version` reads) | [ ] Pass [ ] Fail |
| 3 | Stop the server in terminal 1 with Ctrl+C | The server exits | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters only

Prerequisites: as Criterion 1, server stopped.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | In terminal 1 run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | The server starts | [ ] Pass [ ] Fail |
| 5 | In terminal 2 run `curl -s http://localhost:8010/api/version` | `commit` is `"0123456789ab"` (exactly 12 characters), not the full 40 | [ ] Pass [ ] Fail |
| 6 | Stop the server, run `echo $BUILD_COMMIT` (it must print an empty line), then start it with no variable: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | The server starts | [ ] Pass [ ] Fail |
| 7 | Run `curl -s http://localhost:8010/api/version` | `commit` is `"unknown"` | [ ] Pass [ ] Fail |
| 8 | Stop the server, start it with `BUILD_COMMIT="   "` in front of the same command, and run the curl again | `commit` is `"unknown"` (blank counts as unset) | [ ] Pass [ ] Fail |
| 9 | Stop the server. Open `backend/app/routers/version.py` | It contains no quoted commit value; the commit comes from `get_build_commit()` | [ ] Pass [ ] Fail |

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`

Prerequisites: start the server as in step 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Run `curl -s http://localhost:8010/openapi.json` and find `components.schemas.VersionResponse` | It lists `version` and `commit`, both `"type": "string"`, both in `required` | [ ] Pass [ ] Fail |
| 11 | Stop the server. Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the set and unset commit paths

Prerequisites: PostgreSQL reachable and `DATABASE_URL` exported.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 12 | Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/unit/test_version_schema_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 13 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 14 | Run `uv run --directory backend pytest -q -k "build_commit or commit"` | The selected tests include both a set and an unset case at each tier, and the run exits 0 with no failed or errored test | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 14 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
