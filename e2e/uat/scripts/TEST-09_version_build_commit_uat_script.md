# UAT script, TEST-09: Version endpoint reports the build commit

This item has no UI. Every criterion is verified against the HTTP response or the test run, from a terminal at the repository root.

## Prerequisites

- `uv` installed.
- Port 8011 free.
- No `BUILD_COMMIT` exported in the shell.
- For criterion 4 only: the test database started per `CLAUDE.md` Backing Services, with its connection string exported as `DATABASE_URL` (the integration tier skips without it locally).
- A warning that `DATABASE_URL` is not set is expected and harmless when starting the server.

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `uv run --directory backend uvicorn app.main:app --port 8011` | The log shows `Uvicorn running on http://127.0.0.1:8011` | [ ] | [ ] |
| 1.2 | In a second terminal run `curl -i http://127.0.0.1:8011/api/version` | Status line `HTTP/1.1 200 OK`, header `content-type: application/json`, body `{"version":"<project version>","commit":"unknown"}` with both values strings | [ ] | [ ] |
| 1.3 | Stop the server with Ctrl+C | Server exits | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `BUILD_COMMIT=3f9c2a1b7d4e8f60a1b2c3d4e5f60718293a4b5c uv run --directory backend uvicorn app.main:app --port 8011` | Server starts | [ ] | [ ] |
| 2.2 | Run `curl -s http://127.0.0.1:8011/api/version` | `"commit":"3f9c2a1b7d4e"` (the sha's first 12 characters, not all 40) | [ ] | [ ] |
| 2.3 | Stop the server, restart it with `BUILD_COMMIT=abc123` in front of the same command, and repeat the curl | `"commit":"abc123"` (a short value is returned unchanged) | [ ] | [ ] |
| 2.4 | Stop the server, restart it with `BUILD_COMMIT=` (blank) in front of the same command, and repeat the curl | `"commit":"unknown"` | [ ] | [ ] |
| 2.5 | Open `backend/app/routers/version.py` | No commit string literal appears; `commit` is filled from `get_build_commit()` | [ ] | [ ] |
| 2.6 | Open `backend/app/core/config.py` | `BUILD_COMMIT` and the default `"unknown"` are declared there and nowhere else | [ ] | [ ] |
| 2.7 | Stop the server with Ctrl+C | Server exits | [ ] | [ ] |

## Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

Start the server as in step 1.1 and keep it running for these steps.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://127.0.0.1:8011/docs` in a browser and expand `GET /api/version` | The 200 response schema is `VersionResponse` with `version` (string) and `commit` (string), both required | [ ] | [ ] |
| 3.2 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |
| 3.3 | Stop the server with Ctrl+C | Server exits | [ ] | [ ] |

## Criterion 4: Unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Read the test names in `tests/unit/test_version_service_unit.py` and `tests/integration/test_version_integration.py` | Both files contain a test for `BUILD_COMMIT` set and a test for it unset | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Endpoint returns 200 with version and commit | 1.1 to 1.3 | [ ] Pass  [ ] Fail |
| 2. Commit from BUILD_COMMIT, default unknown, 12 characters | 2.1 to 2.7 | [ ] Pass  [ ] Fail |
| 3. Pydantic schema in backend/app/schemas/ | 3.1 to 3.3 | [ ] Pass  [ ] Fail |
| 4. Tests cover set and unset paths | 4.1 to 4.2 | [ ] Pass  [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass  [ ] Fail
