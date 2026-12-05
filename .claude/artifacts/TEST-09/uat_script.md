# UAT script, TEST-09: Version endpoint reports the build commit

No criterion of this item has a UI: the endpoint is backend only. Each block is executed in a terminal against a locally running backend, and the observable check is the HTTP response.

## Prerequisites

- Repository checked out at branch `feature/TEST-09-version-build-commit`.
- `uv` installed; port 8010 free.
- No `BUILD_COMMIT` exported in the shell (`unset BUILD_COMMIT`).
- A `DATABASE_URL` warning at backend startup is expected and harmless: the version endpoint needs no database.

## Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings

- [ ] 1.1 From the repository root, start the backend: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010`. Expected: the log shows `Uvicorn running on http://127.0.0.1:8010`.
- [ ] 1.2 In a second terminal run `curl -s -i http://localhost:8010/api/version`. Expected: status line `HTTP/1.1 200 OK` and body `{"version":"0.1.0","commit":"unknown"}` (`version` is whatever `backend/pyproject.toml` `[project].version` holds).
- [ ] 1.3 Stop the backend with Ctrl+C.

## Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters

Prerequisites: as for Criterion 1, backend stopped.

- [ ] 2.1 Start the backend with a full sha: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`. Expected: the backend starts.
- [ ] 2.2 Run `curl -s http://localhost:8010/api/version`. Expected: `commit` is `0123456789ab` (exactly 12 characters).
- [ ] 2.3 Stop the backend and start it with a short value: `BUILD_COMMIT=abc123 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then run the same curl. Expected: `commit` is `abc123`.
- [ ] 2.4 Stop the backend and start it with a blank value: `BUILD_COMMIT= uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then run the same curl. Expected: `commit` is `unknown`.
- [ ] 2.5 Open `backend/app/routers/version.py`. Expected: it contains no commit literal; `commit` is set from `get_build_commit()`.
- [ ] 2.6 Optional container check: run `BUILD_COMMIT=fedcba9876543210fedcba9876543210fedcba98 docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version`. Expected: `commit` is `fedcba987654`. Finish with `docker compose down`.

## Criterion 3: Response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: backend running as in Criterion 1 step 1.1.

- [ ] 3.1 Run `curl -s http://localhost:8010/openapi.json`. Expected: under `components.schemas` a `VersionResponse` object lists `version` and `commit`, both `type: string` and both required.
- [ ] 3.2 In the same document, check `paths./api/version.get.responses.200`. Expected: it references `#/components/schemas/VersionResponse`.
- [ ] 3.3 Open `backend/app/schemas/version.py`. Expected: `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

## Criterion 4: Unit and integration tests cover the set and unset commit paths

Prerequisites: repository checked out at the feature branch; uv installed.

- [ ] 4.1 From the repository root run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py`. Expected: the summary line reports no failed or errored test and the command exits 0.
- [ ] 4.2 Re-run the same command with `-v` added. Expected: the unit set includes `test_get_build_commit_returns_env_value_when_set` and `test_get_build_commit_returns_unknown_when_unset`, and the integration set includes `test_get_version_returns_commit_from_build_commit_env` and `test_get_version_returns_unknown_commit_when_build_commit_unset`.

## Summary

| Criterion | Steps | Result (pass/fail) | Notes |
|---|---|---|---|
| 1. 200 with `version` and `commit` | 1.1 to 1.3 | | |
| 2. `commit` from `BUILD_COMMIT`, default `unknown`, 12 characters | 2.1 to 2.6 | | |
| 3. Pydantic schema | 3.1 to 3.3 | | |
| 4. Tests cover set and unset paths | 4.1 to 4.2 | | |

Overall: [ ] PASS  [ ] FAIL
