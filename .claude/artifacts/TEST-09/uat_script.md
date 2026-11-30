# UAT Script: TEST-09 Version endpoint reports the build commit

None of the four acceptance criteria is verifiable through a UI: the feature is backend only and no frontend consumes `GET /api/version`. The observable checks are HTTP responses read with `curl`, the generated API docs, the source files and a test run.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-09-version-build-commit` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend) or `5442` (database); both mappings come from `docker-compose.yml`.
- `.env` copied from `.env.example` (`cp .env.example .env`). It carries no active `BUILD_COMMIT` line: the key is commented out, and it must stay that way for step 3.
- A shell where `BUILD_COMMIT` is not exported (check with `echo "${BUILD_COMMIT:-not set}"`, which must print `not set`).
- A terminal with `curl`, and a browser for step 8.
- Steps 10 and 11 only: `uv` installed on the host. No database is needed for those test files.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running and the `db` service reports healthy.

## Steps

### Criterion 1: `GET /api/version` returns HTTP 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -s -i http://localhost:8010/api/version` | The status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present | [ ] Pass [ ] Fail |
| 2 | Read the body of the same response | A JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit`, both strings | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from one declared source, default `"unknown"`, never a router literal

Prerequisites: as for criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `docker compose up -d --build --force-recreate backend` from a shell where `BUILD_COMMIT` is not exported and `.env` holds no `BUILD_COMMIT` line | The backend container starts | [ ] Pass [ ] Fail |
| 4 | Run `curl -s http://localhost:8010/api/version` | The body's `commit` is `"unknown"`. Note the `version` value | [ ] Pass [ ] Fail |
| 5 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` | The container starts and `commit` is `"0123456789ab"` (the first 12 characters). `version` is unchanged from step 4 | [ ] Pass [ ] Fail |
| 6 | Run `BUILD_COMMIT=abc123 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `"abc123"`, returned unchanged because it is shorter than 12 characters | [ ] Pass [ ] Fail |
| 7 | Open `backend/app/routers/version.py`, then `backend/app/core/config.py` | The router handler takes `commit` from `get_build_commit()` and contains no commit string literal. `BUILD_COMMIT` is read in `config.py` and nowhere else | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: the backend running as for criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response shows the `VersionResponse` schema with `version` and `commit`, both `string` and required | [ ] Pass [ ] Fail |
| 9 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the set and unset commit paths

Prerequisites: `uv` installed.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | Read the test names in `backend/tests/unit/test_version_service_unit.py` and `backend/tests/integration/test_version_integration.py` | Each file has at least one test for `BUILD_COMMIT` set and one for it unset | [ ] Pass [ ] Fail |

### Edge case: a 40-character sha is truncated to 12

Covered by step 5, which exercises the Gherkin scenario "A 40-character sha is truncated to its first 12 characters". No further steps.

## Cleanup

Run `docker compose up -d --force-recreate backend` from a shell where `BUILD_COMMIT` is not exported to return the backend to its default, or `docker compose down` to stop the stack.

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
