# UAT Script: TEST-09 Version endpoint reports the build commit

This feature has no UI: every criterion is verified with `curl` against the running backend, by reading the code, or by running the named tests. Run all commands from the repository root.

## Prerequisites

- Docker and Docker Compose installed and running.
- `.env` copied from `.env.example` (`BUILD_COMMIT` is optional there).
- Nothing else listening on host port `8010` (backend).
- `uv` installed (criterion 4 only).
- A terminal with `curl`.

## Test Environment Setup

1. Run `BUILD_COMMIT=07d1ef9b1c2a docker compose up -d --build backend`.
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/version` | Prints `200` | [ ] Pass [ ] Fail |
| 2 | Run `curl -s http://localhost:8010/api/version` | Prints `{"version":"0.1.0","commit":"07d1ef9b1c2a"}`. The version is whatever `backend/pyproject.toml` declares; both values are strings | [ ] Pass [ ] Fail |

### Criterion 2: `commit` comes from one declared source (env var set at build time, default `"unknown"`)

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `BUILD_COMMIT=07d1ef9b1c2a3d4e5f60718293a4b5c6d7e8f901 docker compose up -d --build backend` (a 40-character sha) | The backend rebuilds and restarts | [ ] Pass [ ] Fail |
| 4 | Run `curl -s http://localhost:8010/api/version` | `commit` is `07d1ef9b1c2a` (the first 12 characters), not the full 40 | [ ] Pass [ ] Fail |
| 5 | Run `BUILD_COMMIT= docker compose up -d --build backend` (blank) | The backend rebuilds | [ ] Pass [ ] Fail |
| 6 | Run `curl -s http://localhost:8010/api/version` | `commit` is `unknown` | [ ] Pass [ ] Fail |
| 7 | Open `backend/app/routers/version.py`, then run `grep -n BUILD_COMMIT backend/app/core/config.py` | The router passes `commit=get_build_commit()` and contains no commit string literal; the grep shows the one place the variable is read | [ ] Pass [ ] Fail |

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Run `curl -s http://localhost:8010/openapi.json` and look at `components.schemas.VersionResponse` | Its `properties` are exactly `version` and `commit`, both `type: string`, both listed under `required` | [ ] Pass [ ] Fail |
| 9 | In the same document, look at `paths./api/version.get.responses.200` | It references `#/components/schemas/VersionResponse` | [ ] Pass [ ] Fail |
| 10 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

### Criterion 4: Unit and integration tests cover the set and unset commit paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` | The run passes: no failed or errored test, exit code 0 | [ ] Pass [ ] Fail |
| 12 | Re-run with `-v` if needed and look for `test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_from_environment` and `test_get_version_reports_unknown_commit_when_build_commit_unset` | Each is `PASSED` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
