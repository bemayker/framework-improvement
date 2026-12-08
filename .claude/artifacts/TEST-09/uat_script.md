# UAT Script: TEST-09 Version endpoint reports the build commit

This feature has no UI. Every check is an HTTP request, a source read or a test run.

## Prerequisites
- Repository checked out on branch `feature/TEST-09-version-build-commit`.
- `uv` and `curl` installed.
- `BUILD_COMMIT` not exported in your shell.
- Port 8010 free. A warning that `DATABASE_URL` is unset is expected and harmless for this endpoint.
- For Criterion 4 step 2: a reachable Postgres, its URL exported as `DATABASE_URL` (the integration tier skips without it; see docs/DEVELOPMENT.md).

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected result | Pass |
|---|---|---|---|
| 1.1 | Run `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` | Log shows `Uvicorn running on http://127.0.0.1:8010` | [ ] Pass [ ] Fail |
| 1.2 | In a second terminal run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK` and `content-type: application/json` | [ ] Pass [ ] Fail |
| 1.3 | Read the body | Exactly two keys: `version` equal to `[project].version` in `backend/pyproject.toml` (e.g. `0.1.0`) and `commit` with a string value | [ ] Pass [ ] Fail |

## Criterion 2: `commit` comes from `BUILD_COMMIT` (default `unknown`, first 12 characters), never a router literal

Stop the server from Criterion 1 (Ctrl+C) first. Stop each server before starting the next.

| # | Step | Expected result | Pass |
|---|---|---|---|
| 2.1 | Start the server with no `BUILD_COMMIT` (command from 1.1), then `curl -s http://localhost:8010/api/version` | `commit` is `unknown` | [ ] Pass [ ] Fail |
| 2.2 | Start with `BUILD_COMMIT=abc1234 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then curl | `commit` is `abc1234` | [ ] Pass [ ] Fail |
| 2.3 | Start with `BUILD_COMMIT=3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then curl | `commit` is `3f9c2a7be41d` (first 12 characters only) | [ ] Pass [ ] Fail |
| 2.4 | Start with `BUILD_COMMIT= uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then curl | `commit` is `unknown` | [ ] Pass [ ] Fail |
| 2.5 | Open `backend/app/routers/version.py` | The handler calls `get_build_commit()` and contains no quoted commit string | [ ] Pass [ ] Fail |
| 2.6 | Optional, Docker Compose: `BUILD_COMMIT=3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a docker compose up -d --build backend`, then curl; then repeat without the variable | `commit` is `3f9c2a7be41d`, then `unknown` | [ ] Pass [ ] Fail [ ] Skipped |

## Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

Start the server as in 1.1 first.

| # | Step | Expected result | Pass |
|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response schema is `VersionResponse` with `version` (string) and `commit` (string), both required | [ ] Pass [ ] Fail |
| 3.2 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] Pass [ ] Fail |

## Criterion 4: Unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass |
|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Run `DATABASE_URL=<your postgres url> uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The run passes: no failed, errored or skipped test on its summary line, and the command exits 0 | [ ] Pass [ ] Fail |
| 4.3 | Open `backend/tests/integration/test_version_integration.py` | `test_get_version_returns_commit_from_build_commit_env` (set path) and `test_get_version_returns_unknown_commit_when_build_commit_unset` (unset path) are both present | [ ] Pass [ ] Fail |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Endpoint returns 200 with version and commit | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. commit from BUILD_COMMIT, truncated, default unknown | 2.1 to 2.6 | [ ] Pass [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Tests cover set and unset paths | 4.1 to 4.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
