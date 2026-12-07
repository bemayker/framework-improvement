# UAT Script: TEST-09 Version endpoint reports the build commit

No criterion is verifiable through the UI: no frontend consumes `GET /api/version`, so every check is an HTTP response, a source file or a test run, from a terminal at the repository root.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-09-version-build-commit` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend) or `5442` (database), both from `docker-compose.yml`.
- No `BUILD_COMMIT` exported in the shell and none in a root `.env` file.
- A terminal with `curl` and `grep`; for Criterion 4, `uv` installed and the backend dependencies synced (`uv sync --directory backend`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   BUILD_COMMIT=9e3cd03293f41987350d1d391729430cb501d4aa docker compose up -d --build backend
   ```
2. Run `docker compose ps` until the `db` and `backend` services report running.

## Steps

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Complete Test Environment Setup | The `db` and `backend` containers report as started | [ ] Pass [ ] Fail |
| 2 | Run `curl -s -i http://localhost:8010/api/version` | The status line reads `HTTP/1.1 200 OK` and the body is a JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit`, both strings | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters)

Prerequisites: the stack from Test Environment Setup is running.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `curl -s http://localhost:8010/api/version` | `commit` is `"9e3cd03293f4"`, the first 12 characters of the 40-character value passed in | [ ] Pass [ ] Fail |
| 4 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `"abc1234"` (12 characters or fewer: unchanged) | [ ] Pass [ ] Fail |
| 5 | Run `docker compose up -d backend` with `BUILD_COMMIT` unset in the shell and absent from `.env`, then `curl -s http://localhost:8010/api/version` | `commit` is `"unknown"` | [ ] Pass [ ] Fail |
| 6 | Open `backend/app/routers/version.py`, then run `grep -rn BUILD_COMMIT backend/app` | The router contains no commit literal; the value comes from `get_build_commit()`, and the grep lists only `backend/app/core/config.py` | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: the stack is running.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Open `http://localhost:8010/docs` in a browser | The `GET /api/version` operation shows a 200 response whose schema is `VersionResponse` | [ ] Pass [ ] Fail |
| 8 | Expand `VersionResponse` in the Schemas section | It lists `version` (string, required) and `commit` (string, required) | [ ] Pass [ ] Fail |
| 9 | Open `backend/app/schemas/version.py` | `VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the set and unset commit paths

Prerequisites: the `db` container is running on host port 5442.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | Read the test names in those three files | Each of `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset` is present | [ ] Pass [ ] Fail |

### Cleanup

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 12 | Run `docker compose down` | The containers stop | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
