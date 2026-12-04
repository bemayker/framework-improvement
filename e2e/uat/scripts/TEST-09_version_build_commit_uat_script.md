# UAT Script: TEST-09 Version endpoint reports the build commit

This item has no UI: every criterion is checked through the HTTP API, the OpenAPI document and the test runner. Run every command from the repository root.

## Prerequisites

- Docker running.
- No `BUILD_COMMIT` line in `.env` (or `.env` copied fresh from `.env.example`), and `BUILD_COMMIT` not exported in your shell.
- `curl` and `uv` installed.
- The backend is published at `http://localhost:8010`.

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `docker compose up -d --build backend` | The `backend` container is running (`docker compose ps` shows it up) | [ ] | [ ] |
| 1.2 | Run `curl -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK`, header `content-type: application/json`, body `{"version":"0.1.0","commit":"unknown"}` (the version is whatever `backend/pyproject.toml` `[project].version` says; both values are quoted strings) | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer

Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `BUILD_COMMIT=9c18fc97c2f2a3e17f4c8fa5b289410ae748cd0d docker compose up -d backend` | The backend container is recreated | [ ] | [ ] |
| 2.2 | Run `curl -s http://localhost:8010/api/version` | Body has `"commit":"9c18fc97c2f2"` (exactly the first 12 characters) | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `"commit":"abc1234"` (shorter values unchanged) | [ ] | [ ] |
| 2.4 | Run `BUILD_COMMIT="   " docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | `"commit":"unknown"` (blank counts as unset) | [ ] | [ ] |
| 2.5 | Run `grep -n 'commit=' backend/app/routers/version.py` | Exactly one line matches, and it reads `commit=get_build_commit()`; no quoted commit literal is assigned to `commit` in the router | [ ] | [ ] |

## Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response shows schema `VersionResponse` with fields `version` (string) and `commit` (string), both required | [ ] | [ ] |
| 3.2 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: Unit and integration tests cover the set and unset commit paths

Prerequisites: uv installed; no database is needed for these files.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Add `-v` to the same command and read the output | `test_get_build_commit_returns_unknown_when_build_commit_unset`, `test_get_build_commit_truncates_a_full_sha_to_first_12_characters`, `test_get_version_returns_unknown_commit_when_build_commit_unset` and `test_get_version_returns_first_12_characters_of_build_commit` each show PASSED | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with version and commit strings | 1.1 to 1.2 | [ ] Pass [ ] Fail |
| 2. commit from BUILD_COMMIT, 12-character rule, default unknown | 2.1 to 2.5 | [ ] Pass [ ] Fail |
| 3. Pydantic schema defines the body | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Unit and integration tests cover set and unset | 4.1 to 4.2 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________  Overall: [ ] Pass [ ] Fail
