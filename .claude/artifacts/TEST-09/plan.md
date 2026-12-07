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
- [ ] 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.
- [ ] 5. When `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12 (added by the tracker comment below; a full 40-character sha is what CI passes in).

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: recorded as criterion 5; the truncation lives in `get_build_commit()` in `backend/app/services/version_service.py` (business rule, service layer), the raw value stays untouched in settings; a value of 12 characters or fewer (including the `unknown` default) is returned unchanged. Covered by unit and integration tests (Criterion coverage rows 5). The comment also fixes the source's name: the environment variable is `BUILD_COMMIT`, which the description left unnamed.
- Assumption (no comment, recorded per the ambiguity rule): the description's note says this item "registers a router in `backend/app/main.py`". On the current main tree the version router (TEST-05) is already registered there (`app.include_router(version_router)`), so this plan extends the existing router, schema and service and does NOT modify `main.py`. Registering it again would be a duplicate route.
- Assumption: a blank or whitespace-only `BUILD_COMMIT` is treated as unset (`unknown`), matching how `CORS_ORIGINS` treats a blank value in `backend/app/core/config.py`; surrounding whitespace is stripped before truncation.
- Merged since the last plan: n/a (fresh plan on the current main tree; the earlier TEST-09 code was removed by reset faa339f6, no `[merged-since]` lines in the dispatch).

## Plan Overview
Backend-only extension of the existing `GET /api/version` endpoint (TEST-05). A new `build_commit` setting reads the `BUILD_COMMIT` environment variable (default `unknown`) in `backend/app/core/config.py`, the one declared source. `version_service.get_build_commit()` reads it through `get_settings()` and truncates it to its first 12 characters. `VersionResponse` gains a `commit: str` field and the router fills it from the service. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container and `.env.example` documents it. No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): response now also carries `commit`. The router stays thin: `VersionResponse(version=get_app_version(), commit=get_build_commit())`, no literal commit string in the router.
- Settings (`backend/app/core/config.py`): add `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper returning `os.environ.get("BUILD_COMMIT", "").strip() or DEFAULT_BUILD_COMMIT`, and the field `build_commit: str = field(default_factory=_read_build_commit)` on `Settings`, read per call like `database_url` and `cors_origins` (coding_standards.md Section 5's invariant: every environment-dependent value in this module reads the environment with a documented default; and its "assert the resolution, not the literal" rule is why the integration set test drives the env value end to end).
- Service layer (`backend/app/services/version_service.py`): add `COMMIT_DISPLAY_LENGTH = 12` and `get_build_commit() -> str` returning `get_settings().build_commit[:COMMIT_DISPLAY_LENGTH]`, with a docstring naming TEST-09 and the 12-character rule. `get_app_version()` is unchanged.
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str`; module and class docstrings updated to name TEST-09.
- Repository layer: none (no data access).
- Migrations: none.
- Runtime wiring: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}` (blank resolves to `unknown` in settings, so the default lives in one place, config.py). `.env.example` gains a commented `BUILD_COMMIT=` entry explaining CI passes the full 40-character sha and the API reports its first 12. The `Dockerfile` is not changed: the value is supplied as an environment variable to the container, which is the declared source.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: none
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "a1b2c3d4e5f6"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

- Errors: `POST /api/version` stays 405 (unchanged).

## Technology Selection
- `build_commit` setting: chose the standard library `os.environ` inside the existing `Settings` dataclass over adding `pydantic-settings` (not installed), because the module already reads every environment value this way and a new dependency is not warranted for one variable.
- Commit truncation: chose a plain string slice (standard library) in the service over any helper or dependency; no alternative needed.
- No net-new module, component or dependency otherwise: the router, schema and service files already exist and are extended.

## File Manifest
### New files
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `build_commit` field read from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_DISPLAY_LENGTH` and `get_build_commit()` (12-character truncation)
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: fill `commit` from `get_build_commit()`
- [B] backend/tests/unit/test_config_unit.py: tests for the `build_commit` setting (set, unset, blank)
- [B] backend/tests/unit/test_version_service_unit.py: tests for `get_build_commit()` (set, unset, truncation, short value)
- [B] backend/tests/integration/test_version_integration.py: update existing exact-body assertions to include `commit`; add set, unset and schema tests
- [B] docker-compose.yml: pass `BUILD_COMMIT` through to the backend service environment
- [B] .env.example: document the optional `BUILD_COMMIT` variable

No dependency is added or changed, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is regenerated.
Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the README's `.env.example` line already names the optional `BUILD_COMMIT`, and project structure, dependencies and test infrastructure are unchanged.
`backend/app/main.py` is not modified: the version router is already registered there (see Re-Plan Feedback).

## Testing Strategy
- Unit tests: `get_build_commit()` (set value, unset default, truncation of a 40-character sha, a value of 12 characters or fewer unchanged) with `get_settings` driven by `monkeypatch.setenv`/`delenv`; `Settings.build_commit` (env value read, unset default `unknown`, blank treated as unset).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing `test_version_service_unit.py`, `test_config_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` with `BUILD_COMMIT` set to a 40-character sha (expects the first 12) and unset (expects `unknown`); OpenAPI schema declares `VersionResponse` with `version` and `commit`; existing tests updated to monkeypatch `BUILD_COMMIT` away and assert the two-key body, since CI may set the variable.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion requires navigation or interaction through the UI; the endpoint has no frontend consumer in this item.
  - Directory: e2e/tests/
  - File: none (no `TEST-09_*.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (a value of exactly 12 characters, or blank `BUILD_COMMIT`), verified against the running backend's HTTP response.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_reports_build_commit_when_set` | Verifying it needs no navigation or interaction: it is a router response shape over HTTP |
| 2 | `commit` comes from one declared source (env var, default `unknown`), never typed into the router | Unit | `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_returns_configured_value_when_set` | Verifying it needs no navigation or interaction: it is a settings resolution rule, and the integration set test proves the env value reaches the response |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_declares_version_response_with_commit` | Verifying it needs no navigation or interaction: it is the router's declared response model |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit, Integration | `test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_when_set`, `test_get_version_reports_unknown_commit_when_unset` | Verifying it needs no navigation or interaction: the criterion is about the unit and integration tiers themselves |
| 5 | `BUILD_COMMIT` longer than 12 characters returns only its first 12 | Unit, Integration | `test_get_build_commit_truncates_full_sha_to_first_12_characters`, `test_get_build_commit_keeps_value_of_12_characters_or_fewer`, `test_get_version_reports_build_commit_when_set` | Verifying it needs no navigation or interaction: it is a service-layer string rule, checked end to end over HTTP |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | commit from `BUILD_COMMIT`, default `unknown` | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is unset, When a client requests GET /api/version, Then commit is "unknown" |
| 3 | Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /openapi.json, Then VersionResponse lists version and commit as strings |
| 4 | set and unset paths tested | covered at Unit and Integration, see Criterion coverage | Given the backend test suite, When the version tests run, Then they pass |
| 5 | first 12 characters of a longer sha | covered at Unit and Integration, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When a client requests GET /api/version, Then commit is its first 12 characters |

## Manual verification plan
None of these criteria is visible in the UI: the endpoint has no frontend consumer in this item, so each block verifies the HTTP response of the running backend at `http://localhost:8010` with curl from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
Prerequisites: the stack is running with `docker compose up -d --build` from the repository root, with no `BUILD_COMMIT` in the shell or `.env`.
1. Run `curl -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the body is `{"version":"0.1.0","commit":"unknown"}` (the version is the `[project].version` in `backend/pyproject.toml`).
2. Check the body → it has exactly two keys, `version` and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/version` → `commit` is `unknown`.
2. Run `BUILD_COMMIT=abc1234 docker compose up -d backend` → the backend container is recreated.
3. Run `curl -s http://localhost:8010/api/version` → `commit` is `abc1234`.
4. Open `backend/app/routers/version.py` → no commit string literal appears in it; the value comes from `get_build_commit()`.
5. Run `BUILD_COMMIT= docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is back to `unknown`.

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response shows the `VersionResponse` schema with `version` (string) and `commit` (string).
2. Open `backend/app/schemas/version.py` → `VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a PostgreSQL instance reachable through `DATABASE_URL` (see `.env.example`) for the integration tier.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Read the collected test names with `uv run --directory backend pytest -q --collect-only tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` → the list includes `test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset`.

### Criterion 5: a `BUILD_COMMIT` longer than 12 characters returns its first 12
Prerequisites: as Criterion 1.
1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → `commit` is `0123456789ab` (12 characters).
3. Run `BUILD_COMMIT=0123456789ab docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `0123456789ab`, unchanged.
4. Run `BUILD_COMMIT= docker compose up -d backend` → the container returns to the default and `commit` reads `unknown`.
