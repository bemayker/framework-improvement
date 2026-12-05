# UAT Script, TEST-09: Version endpoint reports the build commit

This feature has no UI. Every criterion is verified through an HTTP call or by reading the code and a test run.

## Prerequisites

- The stack is up from the repo root with `docker compose up -d --build`, and `BUILD_COMMIT` is not exported in your shell.
- The backend answers on `http://localhost:8010`.
- `curl` and `uv` are installed.

## Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/version` | The status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present | [ ] | [ ] |
| 1.2 | Read the body | Exactly two keys, for example `{"version":"0.1.0","commit":"unknown"}`; `version` matches `[project].version` in `backend/pyproject.toml` | [ ] | [ ] |

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters only

Prerequisite: the stack can be restarted from the repo root.

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `docker compose up -d --force-recreate backend` with `BUILD_COMMIT` unset, then `curl -s http://localhost:8010/api/version` | The body shows `"commit":"unknown"` | [ ] | [ ] |
| 2.2 | Run `BUILD_COMMIT=abc1234 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` | The body shows `"commit":"abc1234"` | [ ] | [ ] |
| 2.3 | Run `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` | The body shows `"commit":"3f9c2ab71d04"` (12 characters) | [ ] | [ ] |
| 2.4 | Open `backend/app/routers/version.py` | The router passes `commit=get_build_commit()` and contains no quoted commit value | [ ] | [ ] |
| 2.5 | Run `docker compose up -d --force-recreate backend` again with `BUILD_COMMIT` unset, then `curl -s http://localhost:8010/api/version` | The body is back to `"commit":"unknown"` | [ ] | [ ] |

## Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`

Not verifiable through a UI. Observable check:

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `backend/app/schemas/version.py` | `class VersionResponse(BaseModel)` declares `version: str` and `commit: str` | [ ] | [ ] |
| 3.2 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` | The 200 response schema is `VersionResponse` with the two string fields `version` and `commit` | [ ] | [ ] |

## Criterion 4: Unit and integration tests cover the set and unset commit paths

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` from the repo root | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Read the test names in those files | `test_get_build_commit_returns_configured_commit` and `test_get_version_reports_build_commit_from_environment` cover the set path; `test_get_build_commit_returns_unknown_when_unset` and `test_get_version_reports_unknown_commit_when_build_commit_unset` cover the unset path | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with version and commit | 1.1 to 1.2 | [ ] Pass  [ ] Fail |
| 2. commit from BUILD_COMMIT, default unknown, 12 characters | 2.1 to 2.5 | [ ] Pass  [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass  [ ] Fail |
| 4. Tests cover set and unset paths | 4.1 to 4.2 | [ ] Pass  [ ] Fail |

Tester: ____________  Date: ____________
