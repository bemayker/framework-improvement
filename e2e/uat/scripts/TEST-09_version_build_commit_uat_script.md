# UAT Script, TEST-09: Version endpoint reports the build commit

This item has no UI. Every criterion is verified through HTTP requests and the test suite.

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. GET /api/version returns 200 with version and commit | 1.1 to 1.2 | [ ] Pass [ ] Fail |
| 2. commit from BUILD_COMMIT, default unknown, first 12 characters | 2.1 to 2.5 | [ ] Pass [ ] Fail |
| 3. Body defined by a Pydantic schema | 3.1 to 3.3 | [ ] Pass [ ] Fail |
| 4. Tests cover set and unset commit paths | 4.1 to 4.2 | [ ] Pass [ ] Fail |

## Criterion 1: GET /api/version returns 200 with version and commit

Prerequisites: the stack is up with `docker compose up -d --build` from the repository root, with no `BUILD_COMMIT` exported in the shell.

- [ ] 1.1 Run `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8010/api/version`. Expected: prints `200`.
- [ ] 1.2 Run `curl -s http://localhost:8010/api/version`. Expected: a JSON object with exactly two keys, `version` (for example `0.1.0`, matching `[project].version` in `backend/pyproject.toml`) and `commit`, both strings.

## Criterion 2: commit comes from BUILD_COMMIT, default "unknown", first 12 characters when longer

Prerequisites: as for Criterion 1.

- [ ] 2.1 With `BUILD_COMMIT` unset, run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `unknown`.
- [ ] 2.2 Restart the backend with a full sha: `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up -d backend`. Expected: the backend container restarts.
- [ ] 2.3 Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `3f9c2ab71d04` (12 characters, the sha's first 12).
- [ ] 2.4 Restart with a short value: `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `abc1234`, unchanged.
- [ ] 2.5 Open `backend/app/routers/version.py`. Expected: no commit string literal; `commit` is filled from `get_build_commit()`.

## Criterion 3: the body is defined by a Pydantic schema in backend/app/schemas/

Prerequisites: the stack is up.

- [ ] 3.1 Open `http://localhost:8010/docs` in a browser. Expected: the `GET /api/version` operation shows a 200 response of schema `VersionResponse`.
- [ ] 3.2 Expand `VersionResponse` in the Schemas section. Expected: it lists `version` and `commit`, both `string` and required.
- [ ] 3.3 Open `backend/app/schemas/version.py`. Expected: `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

## Criterion 4: unit and integration tests cover the set and unset commit paths

Prerequisites: a checkout of the branch, `uv` installed.

- [ ] 4.1 Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py`. Expected: the summary line reports no failed or errored test and the command exits 0.
- [ ] 4.2 Run the same command with `-v` and read the test names. Expected: a set-commit test (for example `test_get_version_returns_build_commit_from_environment`) and an unset-commit test (`test_get_version_returns_unknown_commit_when_build_commit_unset`) at integration level, and the `test_settings_build_commit_*` and `test_get_build_commit_*` tests at unit level.
