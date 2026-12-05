# UAT script, TEST-09: Version endpoint reports the build commit

No criterion is verifiable through the app's UI (the frontend does not display the commit). Each block uses the backend's HTTP API and its OpenAPI page instead.

## Prerequisites

- Docker running; repository root as working directory; no `BUILD_COMMIT` in `.env`.
- Backend reachable at `http://localhost:8010` after `docker compose up -d --build backend`.
- `uv` installed (Criterion 4 only; those files need no database).

## Criterion 1: GET /api/version returns 200 with version and commit

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `docker compose up -d --build backend` | The backend container reports running | [ ] | [ ] |
| 1.2 | Run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/version` | Prints `200` | [ ] | [ ] |
| 1.3 | Run `curl -s http://localhost:8010/api/version` | A JSON object with exactly two keys, `version` (the `[project].version` value in `backend/pyproject.toml`) and `commit`, both strings | [ ] | [ ] |

## Criterion 2: commit comes from BUILD_COMMIT, default unknown, first 12 characters

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `docker compose up -d --build backend` with no `BUILD_COMMIT` set, then `curl -s http://localhost:8010/api/version` | `commit` is `"unknown"` | [ ] | [ ] |
| 2.2 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `"0123456789ab"` (the first 12 characters, not the full 40) | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=abc1234 docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version` | `commit` is `"abc1234"` (unchanged, shorter than 12) | [ ] | [ ] |
| 2.4 | Open `backend/app/routers/version.py` | It contains no commit literal; it calls `get_build_commit()` | [ ] | [ ] |

## Criterion 3: Response body defined by a Pydantic schema

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser | The Swagger page loads | [ ] | [ ] |
| 3.2 | Expand `GET /api/version` and its 200 response | The schema is `VersionResponse` with string properties `version` and `commit` | [ ] | [ ] |
| 3.3 | Open `backend/app/schemas/version.py` | `VersionResponse` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: Unit and integration tests cover the set and unset commit paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 4.2 | Run the same command with `-v` | The output lists `test_get_build_commit_truncates_full_sha_to_first_twelve_characters`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_when_build_commit_set` and `test_get_version_returns_unknown_commit_when_build_commit_unset`, each PASSED | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with version and commit | 1.1 to 1.3 | | |
| 2. BUILD_COMMIT source, default, truncation | 2.1 to 2.4 | | |
| 3. Pydantic schema | 3.1 to 3.3 | | |
| 4. Unit and integration tests | 4.1 to 4.2 | | |

Overall result: [ ] PASS  [ ] FAIL

Tester: ____________  Date: ____________
