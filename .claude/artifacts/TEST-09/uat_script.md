# UAT Script: TEST-09 Version endpoint reports the build commit

This feature has no UI; every check is an HTTP response read in a browser tab or with curl, from the repository root.

## Prerequisites
- Docker running; no other service on ports 8010, 5183 or 5442.
- `BUILD_COMMIT` not exported in your shell, unless a step sets it.
- For Criterion 4: the Postgres container started per `CLAUDE.md` Backing Services, with its connection string known.

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `docker compose up -d --build backend` | The backend container starts and reports running in `docker compose ps` | [ ] | [ ] |
| 1.2 | Open `http://localhost:8010/api/version` in a browser | JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit` | [ ] | [ ] |
| 1.3 | Run `curl -i http://localhost:8010/api/version` | First line reads `HTTP/1.1 200 OK` and the body is the same two-key object | [ ] | [ ] |

## Criterion 2: `commit` comes from one declared source, default `"unknown"`
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `docker compose build backend` then `docker compose up -d backend` | The container restarts | [ ] | [ ] |
| 2.2 | Open `http://localhost:8010/api/version` | `commit` reads `"unknown"` | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=abc123 docker compose build backend` then `docker compose up -d backend` | The container restarts | [ ] | [ ] |
| 2.4 | Reload `http://localhost:8010/api/version` | `commit` reads `"abc123"` | [ ] | [ ] |
| 2.5 | Open `backend/app/routers/version.py` | No commit string literal appears; the handler calls `get_build_commit()` | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` | The Swagger page lists `GET /api/version` | [ ] | [ ] |
| 3.2 | Expand `Schemas` at the bottom and open `VersionResponse` | Lists `version` (string, required) and `commit` (string, required) | [ ] | [ ] |
| 3.3 | Open `backend/app/schemas/version.py` | `VersionResponse` declares `version: str` and `commit: str` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the set and unset commit paths
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Run `DATABASE_URL={connection string} uv run --directory backend pytest -q tests/integration/test_version_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 5: `BUILD_COMMIT` longer than 12 characters returns only its first 12
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 5.1 | Run `BUILD_COMMIT=3f2a9c1d4e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c docker compose build backend` then `docker compose up -d backend` | The container restarts | [ ] | [ ] |
| 5.2 | Open `http://localhost:8010/api/version` | `commit` reads `"3f2a9c1d4e5b"` (12 characters) | [ ] | [ ] |
| 5.3 | Run `BUILD_COMMIT="   " docker compose build backend` then `docker compose up -d backend`, and reload the page | `commit` reads `"unknown"` (blank counts as unset) | [ ] | [ ] |

## Summary
| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with version and commit | 3 | | |
| 2. Single declared source, default unknown | 5 | | |
| 3. Pydantic schema | 3 | | |
| 4. Set and unset paths tested | 2 | | |
| 5. First 12 characters | 3 | | |

Overall result: [ ] Pass  [ ] Fail
