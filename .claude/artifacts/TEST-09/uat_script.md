# UAT Script: TEST-09 Version endpoint reports the build commit

This item has no UI of its own: every check reads the JSON the backend returns, in a browser address bar or with `curl`.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-09-version-build-commit` (or, once merged, on `main`).
- Root `.env` copied from `.env.example` (`cp .env.example .env`), with no `BUILD_COMMIT` set in it or in the shell, unless a step says otherwise.
- No other process bound to host port `8010` (backend).
- A terminal with `curl`; `uv` installed for criterion 4, and a Postgres reachable through `DATABASE_URL` for its integration tier (the backing-services recipe in `CLAUDE.md`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up --build -d backend
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser | The page shows a JSON object with exactly two keys: `version` (the value of `[project].version` in `backend/pyproject.toml`, e.g. `0.1.0`) and `commit` | [ ] Pass [ ] Fail |
| 2 | Run `curl -i http://localhost:8010/api/version` | The first line reads `HTTP/1.1 200 OK` and the body matches step 1 | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | With no `BUILD_COMMIT` in `.env` or the shell, run `docker compose up --build -d backend`, then open `http://localhost:8010/api/version` | `commit` is `unknown` | [ ] Pass [ ] Fail |
| 4 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d backend`, then reload the URL | `commit` is `0123456789ab` (the first 12 characters) | [ ] Pass [ ] Fail |
| 5 | Run `BUILD_COMMIT=abc1234 docker compose up --build -d backend`, then reload the URL | `commit` is `abc1234` (shorter values are unchanged) | [ ] Pass [ ] Fail |
| 6 | Open `backend/app/routers/version.py` | The handler calls `get_build_commit()` and contains no commit string literal | [ ] Pass [ ] Fail |

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Open `http://localhost:8010/docs`, expand `GET /api/version`, open its 200 response schema | It is `VersionResponse` with `version` and `commit`, both required strings | [ ] Pass [ ] Fail |
| 8 | Open `backend/app/schemas/version.py` | `VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the set and unset commit paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 10 | Re-run step 9 with `-v` added | `test_get_version_returns_commit_from_build_commit_env` and `test_get_version_returns_unknown_commit_when_build_commit_unset` are both reported as passed | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
