# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> A client can ask the API which build it is talking to.
>
> Acceptance criteria:
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> Notes: Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete. Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters, `commit` is its first 12 (tracker comment, see Re-Plan Feedback).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the comment overrides the description where it adds detail. The env var is named `BUILD_COMMIT`; `version_service.get_build_commit()` returns the first 12 characters of a longer value and a value of 12 characters or fewer unchanged; criterion 2 above carries the rule, and a unit test (`test_get_build_commit_truncates_to_first_twelve_characters`) plus an integration test with a 40-character sha (`test_get_version_truncates_full_sha_commit_to_twelve_characters`) cover it. Assumption: `"unknown"` (7 characters) is returned as-is; truncation applies to the configured value only.
- Merged since the last plan: n/a (fresh plan, branched from current main 2c7227c4).
- Assumption (description vs code): the description says this item "registers a router in `backend/app/main.py`". On main, `GET /api/version` already exists (TEST-05: `backend/app/routers/version.py`, already registered by `app.include_router(version_router)` in `backend/app/main.py`). This plan extends that existing endpoint and **does not touch `backend/app/main.py`**; adding a second `/api/version` router would duplicate the route. Scheduling consequence: TEST-09 and BUG-01 do not share `main.py`.
- Assumption ("set at build time"): the value reaches the process as the `BUILD_COMMIT` environment variable, passed through `docker-compose.yml` as `${BUILD_COMMIT:-unknown}` so whatever builds or starts the stack (CI passes the full sha) supplies it. No Dockerfile ARG and no CI workflow edit: neither is required by a criterion, and CI wiring is owned by `/sync-project`.
- Assumption (blank value): a set-but-blank `BUILD_COMMIT` (empty or whitespace) resolves to `"unknown"`, matching how `CORS_ORIGINS` treats a blank value in the same settings module, and surrounding whitespace is stripped before truncation.

## Plan Overview
Backend-only extension of the existing TEST-05 version endpoint. `Settings` in `backend/app/core/config.py` gains a `build_commit` field read per call from `BUILD_COMMIT` (default `"unknown"`), consistent with the module's other environment-read values. `version_service.get_build_commit()` reads it through `get_settings()` and applies the 12-character cap. `VersionResponse` gains `commit: str`; the router fills it from the service. `docker-compose.yml` passes `BUILD_COMMIT` to the backend container. Existing version tests that assert the exact body `{"version": ...}` are updated to the new shape. No database, no frontend, no new dependency, no change to `backend/app/main.py`.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05) now returns `version` and `commit`. No new route; the router stays registered where it is in `backend/app/main.py`, which this item does not modify.
- Service layer: `backend/app/services/version_service.py` adds `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`. `UNKNOWN_VERSION`-style sentinel reuse: the default `"unknown"` lives in config as `DEFAULT_BUILD_COMMIT`, not in the router or service.
- Config: `backend/app/core/config.py` adds `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (strip; blank or unset returns the default) and the field `build_commit: str = field(default_factory=_read_build_commit)`, read per call like `database_url` and `cors_origins`.
- Schema: `backend/app/schemas/version.py` `VersionResponse` adds `commit: str`.
- Router: `backend/app/routers/version.py` returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`; no literal commit string.
- Repository layer: none (no data access).
- Migrations: none.
- Runtime wiring: `docker-compose.yml` backend `environment:` adds `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`.
- Module docstrings name TEST-09 and the why, per `.claude/project-standards.md` Documentation convention; every new public function carries a docstring (the `docstrings` gate row).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version
- Request: none
- Response: 200, `application/json`, schema `VersionResponse { version: str, commit: str }`

```json
{"version": "0.1.0", "commit": "2c7227c4a762"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

## Technology Selection
- Commit source: chose a `Settings` field read from the `BUILD_COMMIT` environment variable via the standard library `os.environ` (the pattern `config.py` already uses) over a new settings library such as pydantic-settings, because stdlib reading in the existing dataclass covers the need and keeps one configuration style in the module.
- 12-character cap: chose a plain string slice over any git or hashing helper, because the value is supplied already computed and only needs shortening.
- No other net-new component, module or dependency is introduced: the schema, service and router files already exist.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios per criterion plus one edge case (40-character sha truncated to 12)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `build_commit` settings field read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH` and `get_build_commit()` applying the 12-character cap
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit` from `get_build_commit()`
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}` to the backend service
- [B] backend/tests/unit/test_config_unit.py: tests for `build_commit` set, unset and blank
- [B] backend/tests/unit/test_version_service_unit.py: tests for `get_build_commit()` set, unset and truncation
- [B] backend/tests/integration/test_version_integration.py: update the exact-body assertions to include `commit`; add set, unset, truncation and OpenAPI-schema tests
- [Docs] docs/DEVELOPMENT.md: document the `BUILD_COMMIT` environment variable (run configuration changes)

`backend/app/main.py` is NOT modified: the version router is already registered there by TEST-05. No dependency changes, so no lockfile entry. `README.md` needs no edit: project structure, dependencies and test infrastructure are unchanged; only `docs/DEVELOPMENT.md` gains the new run-configuration variable. No E2E spec: no criterion needs navigation or interaction through the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (set, unset, blank) and `get_build_commit()` (set, unset, truncation, a value of exactly 12 kept whole), with the environment set through `monkeypatch`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_config_unit.py`, `test_version_service_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` with `BUILD_COMMIT` set, unset and set to a 40-character sha; OpenAPI document shows `VersionResponse` with `version` and `commit`; existing TEST-05 tests updated to the new body shape.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. Enabled per CLAUDE.md, but no criterion is verified through UI navigation or interaction (backend only; the footer display is TEST-10).
  - Directory: e2e/tests/
  - File: none
- UAT scenarios: one scenario per criterion plus the truncation edge case, against the HTTP endpoint.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router request/response behaviour |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters of a longer value), never typed into the router | Unit | `test_settings_build_commit_reads_environment`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_defaults_to_unknown_when_blank`, `test_get_build_commit_truncates_to_first_twelve_characters`, `test_get_version_reports_commit_from_build_commit_env` | verifying it needs no navigation or interaction: it is a configuration-resolution rule, asserted through the env var rather than a literal |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_version_response_schema_has_version_and_commit` | verifying it needs no navigation or interaction: it is the router's declared response model, read from the OpenAPI document |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_commit_from_build_commit_env`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a property of the test suite itself, at unit and integration tier |

Additional test (comment-driven edge case, integration): `test_get_version_truncates_full_sha_commit_to_twelve_characters`; and unit `test_get_build_commit_keeps_value_of_exactly_twelve_characters`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default unknown, capped at 12 | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When a client requests GET /api/version, Then commit equals its first 12 characters; Given it is unset, Then commit is unknown |
| 3 | Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /openapi.json, Then VersionResponse lists version and commit as strings |
| 4 | Tests cover set and unset | covered at Unit, see Criterion coverage | Given the repository, When the version unit and integration tests run, Then they pass |

## Manual verification plan
None of these criteria is verifiable through the UI (backend only; the footer display is TEST-10). Each block gives the observable HTTP check instead, run from a terminal against the backend on port 8010.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: from the repository root, the stack started with `docker compose up -d --build` (no `BUILD_COMMIT` exported).
1. Run `curl -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the body is `{"version":"0.1.0","commit":"unknown"}` (the version is whatever `backend/pyproject.toml` `[project].version` says).
2. Open `http://localhost:8010/api/version` in a browser → the same JSON is shown, with exactly the two keys `version` and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters of a longer value
Prerequisites: stack from Criterion 1 running.
1. Run `BUILD_COMMIT=2c7227c4a76220bf1566a3c23c4d3adebab8f464 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → the body's `commit` is `2c7227c4a762` (the first 12 characters of the sha).
3. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `abc1234` (shorter than 12, unchanged).
4. Run `docker compose up -d backend` with `BUILD_COMMIT` not exported, then `curl -s http://localhost:8010/api/version` → `commit` is `unknown`.
5. Open `backend/app/routers/version.py` → it contains no commit string literal; the value comes from `get_build_commit()`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: stack running.
1. Open `http://localhost:8010/docs` → the `GET /api/version` operation shows the response schema `VersionResponse`.
2. Expand `VersionResponse` under Schemas → it lists `version` (string, required) and `commit` (string, required).
3. Open `backend/app/schemas/version.py` → `VersionResponse` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a PostgreSQL reachable through `DATABASE_URL` (see docs/DEVELOPMENT.md; `docker compose up -d db` exposes it on port 5442).
1. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read the test names in those files → `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_commit_from_build_commit_env` and `test_get_version_reports_unknown_commit_when_build_commit_unset` are present.
