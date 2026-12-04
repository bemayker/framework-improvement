# UAT Script: TEST-09 Version endpoint reports the build commit

This item has no UI. Every check is an HTTP call or a test run from a terminal at the repository root, which is the observable check for a backend-only endpoint.

## Prerequisites

- Repository checked out locally, on branch `feature/TEST-09-version-build-commit` (or, once merged, on `main`).
- Backend dependencies installed: `uv sync --directory backend`.
- Host port `8010` free. Stop each backend before starting the next one.
- A terminal with `curl`. A second terminal for the `curl` calls while the backend runs in the first.
- Step 7 only: Docker and Docker Compose installed and running.
- No root `.env` file is required. `BUILD_COMMIT` is optional; leaving it unset resolves to `unknown`.

## Steps

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Start the backend without a commit: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | The log shows `Uvicorn running on http://127.0.0.1:8010`. A DATABASE_URL warning is expected and harmless | [ ] Pass [ ] Fail |
| 2 | In a second terminal run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/version` | Prints `200` | [ ] Pass [ ] Fail |
| 3 | Run `curl -s http://localhost:8010/api/version` | A JSON object with exactly two keys, `version` (the `[project].version` from backend/pyproject.toml) and `commit`, both strings | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer

Prerequisites: the backend from Criterion 1 stopped (Ctrl+C).

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Start the backend with `BUILD_COMMIT` unset (as in step 1) and run `curl -s http://localhost:8010/api/version` | `commit` is `"unknown"` | [ ] Pass [ ] Fail |
| 5 | Stop it, then start it with a 40-character sha: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, and run the same curl | `commit` is `"0123456789ab"` (the first 12 characters) | [ ] Pass [ ] Fail |
| 6 | Stop it, start it with `BUILD_COMMIT=abc1234`, run the same curl | `commit` is `"abc1234"` (12 characters or fewer is returned unchanged) | [ ] Pass [ ] Fail |
| 7 | Build-time path: stop the backend, then run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d backend`, wait until `docker compose ps` shows `backend` running, then run `curl -s http://localhost:8010/api/version`. Run `docker compose down` afterwards | `commit` is `"0123456789ab"`, set through the Dockerfile `ARG` and the compose build arg | [ ] Pass [ ] Fail |
| 8 | Open backend/app/routers/version.py | It contains no commit string literal; the value comes from `get_build_commit()` | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: the backend running as in step 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | Open backend/app/schemas/version.py | `VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |
| 10 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response schema is `VersionResponse` with the fields `version` and `commit`, both string | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the set and unset commit paths

Prerequisites: backend dependencies installed.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 12 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] Pass [ ] Fail |
| 13 | Open backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py | Each has a test for `BUILD_COMMIT` set and one for it unset | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
