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
>
> (ClickUp task 123k99cwybk.)

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.
- [ ] 5. (From the tracker clarification, which amends criterion 2) When `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12; a full 40-character sha is what CI passes in.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: added as acceptance criterion 5; `get_build_commit()` in `backend/app/services/version_service.py` truncates to `BUILD_COMMIT_LENGTH = 12`. Assumptions recorded because the comment is silent on them: surrounding whitespace is stripped before the length check; a blank or whitespace-only value counts as unset and yields `"unknown"`; values of 12 characters or fewer (including the default `"unknown"`) are returned unchanged; no hex validation and no lower-casing are applied (not asked for, so not built).
- Comment (tracker): "mayker-dev (answering the review clarification on BUILD_COMMIT length): implemented in PR #94. get_build_commit() in backend/app/services/version_service.py returns the first 12 characters (BUILD_COMMIT_LENGTH = 12) when BUILD_COMMIT is longer; shorter values, including the default \"unknown\", are returned unchanged. Tests cover 40 → 12, exactly 12, shorter, unset and blank. Assumption recorded: no hex validation or lower-casing is applied. Run deliver-20261005T151552Z." → Not acted on as a requirement: it is an automated framework note from an earlier run (it does not start with `mayker-dev:` only because of its parenthesis), not a stakeholder instruction, and that PR's code is absent from main after the sandbox reset. Its recorded shape agrees with the human clarification above, so this plan keeps the same names and edge cases rather than diverging from them.
- The tracker also carries 69 automated `mayker-dev: PR opened for TEST-09 …` notes from earlier runs; they are run logs, not feedback, and carry no instruction this plan acts on.

## Plan Overview
Backend only. `GET /api/version` already exists on main (TEST-05: router, service, schema, all registered in `backend/app/main.py`). This item extends it: a new `build_commit` setting read from the `BUILD_COMMIT` environment variable in `backend/app/core/config.py` (the one declared source, read per call like `database_url` and `cors_origins`), a `get_build_commit()` service function that normalises it (strip, blank means unset, default `"unknown"`, cut to 12 characters), a `commit: str` field on `VersionResponse`, and the router passing the service's value through. The Docker build declares `BUILD_COMMIT` as a build argument baked into the image's environment, so "set at build time" has a real mechanism; compose forwards it empty when unset, and the service alone owns the `"unknown"` default. **`backend/app/main.py` needs no change**: the version router is already registered, so this item does not collide with BUG-01 there.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05): response gains `commit`. No new endpoint, no new router, no registration change in `backend/app/main.py`.
- Settings (`backend/app/core/config.py`): add `build_commit: str | None = field(default_factory=lambda: os.environ.get("BUILD_COMMIT"))` to `Settings`, matching how `database_url` is read (per call, `coding_standards.md` Section 5's invariant: every environment-dependent value in the settings module is read the same way). The module docstring gains one line naming TEST-09.
- Service layer (`backend/app/services/version_service.py`): add constants `UNKNOWN_COMMIT = "unknown"` and `BUILD_COMMIT_LENGTH = 12`, and `get_build_commit() -> str`: read `get_settings().build_commit`; strip whitespace; return `UNKNOWN_COMMIT` when the result is `None` or empty; otherwise return `value[:BUILD_COMMIT_LENGTH]`. Docstring explains why (criterion 5, CI passes a 40-character sha). The module docstring gains TEST-09.
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str` with a field docstring comment naming its source.
- Router (`backend/app/routers/version.py`): `return VersionResponse(version=get_app_version(), commit=get_build_commit())`. No literal commit string anywhere in the router.
- Build wiring: `backend/Dockerfile` adds `ARG BUILD_COMMIT=` (empty) and `ENV BUILD_COMMIT=${BUILD_COMMIT}` before `CMD`; `docker-compose.yml` backend `build:` gains `args: BUILD_COMMIT: ${BUILD_COMMIT:-}`. Neither file repeats `"unknown"`: an empty value is blank, the service maps blank to `UNKNOWN_COMMIT`, so the default has exactly one source (`coding_standards.md` Section 5, one value, one source); `.env.example` gains a commented `BUILD_COMMIT=` entry (the README's file tree already describes `.env.example` as carrying an optional `BUILD_COMMIT`, so this makes that line true).
- Repository layer: none (no data access).
- Migrations: none.
- Out of scope, recorded: no CI workflow (`.github/workflows/pr-tests.yml`) is changed to pass the sha in; the criteria ask for the declared source and its default, not for CI to set it. Built images report `"unknown"` until a build passes `--build-arg BUILD_COMMIT=$(git rev-parse HEAD)`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: none (no body, no query parameters)
- Response: 200, `application/json`, body defined by `VersionResponse` in `backend/app/schemas/version.py`:

```json
{"version": "0.1.0", "commit": "6a8a8182c0ff"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`version` keeps TEST-05's behaviour (installed `task-notes-backend` metadata, `"unknown"` when not installed). Any other method remains 405.

## Technology Selection
- Reading `BUILD_COMMIT`: chose the stdlib `os.environ.get` inside the existing `Settings` dataclass over adding `pydantic-settings` (not installed) or a new config module, because the project's settings module already reads `DATABASE_URL` and `CORS_ORIGINS` this way and one more field covers the need.
- Truncation and blank handling: chose `str.strip()` and slicing (stdlib) over any validation library; nothing beyond a few lines is needed.
- Response field: chose a field on the existing Pydantic `VersionResponse` (installed dependency) over a new schema class, because the endpoint and schema already exist.
- Build-time injection: chose Docker's native `ARG` plus `ENV` and compose's native `build.args` over a generated version file or a build script, because both are platform features the project already uses.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus the blank-value edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/core/config.py: add `build_commit` to `Settings`, read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `UNKNOWN_COMMIT`, `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: pass `commit=get_build_commit()` into the response
- [B] backend/Dockerfile: `ARG BUILD_COMMIT=` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`
- [B] docker-compose.yml: backend `build.args` forwards `BUILD_COMMIT`, empty when unset
- [B] .env.example: document the optional `BUILD_COMMIT` variable
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` (set, unset, blank, 40 to 12, exactly 12, shorter)
- [B] backend/tests/unit/test_config_unit.py: unit tests that `build_commit` reads `BUILD_COMMIT` per call and is `None` when unset
- [B] backend/tests/integration/test_version_integration.py: update the two TEST-05 assertions that compare the whole body to `{"version": ...}` (they break once `commit` is added), and add set, unset, truncation and schema tests

`backend/app/main.py` is NOT modified: the version router is already registered by TEST-05, so this item does not touch the file BUG-01 edits.
No E2E spec is produced: no criterion requires navigation or interaction through a UI (see Criterion coverage), so Phase D writes no `e2e/tests/` file.
No dependency changes, so no lockfile (`backend/uv.lock`, `package-lock.json`) is regenerated.
Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the README's file tree already lists the optional `BUILD_COMMIT` in `.env.example`, and project structure, test infrastructure and dependencies are unchanged.

## Testing Strategy
- Unit tests: `get_build_commit()` in the service layer (set, unset, blank, whitespace-padded, 40-character truncation, exactly 12, shorter than 12), with `get_settings` or the environment monkeypatched; `Settings.build_commit` reading `BUILD_COMMIT` per call.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (extends the existing `test_version_service_unit.py` and `test_config_unit.py`)
- Integration tests: `GET /api/version` through the real FastAPI request/response cycle with `BUILD_COMMIT` set (40-character sha), unset and blank; response schema published in OpenAPI; existing TEST-05 tests updated to the new body shape. No database needed (the endpoint has none).
  - Directory: backend/tests/integration/
- E2E tests: none warranted. The feature is a JSON endpoint with no UI; verifying it through a browser would bypass nothing and add nothing (`testing_standards.md` Section 5: an E2E test calling the API directly is a router integration test).
  - Directory: e2e/tests/ (no file for this item)
  - File: n/a for this item, no spec produced
- UAT scenarios: one Gherkin scenario per criterion plus the blank-value edge case, verified by HTTP calls against the running stack.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit` | Verifying it needs no navigation or interaction: it is a router response shape, checked through the real HTTP cycle |
| 2 | `commit` comes from the declared `BUILD_COMMIT` source, default `"unknown"` | Unit | `test_get_build_commit_returns_env_value_when_set`, `test_settings_build_commit_reads_environment_per_call`, `test_get_version_reports_build_commit_from_environment` | Verifying it needs no navigation or interaction: it is a settings and service rule, plus one router test proving the router passes it through |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_version_response_schema_is_version_response` | Verifying it needs no navigation or interaction: it is the OpenAPI schema the router publishes |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_get_build_commit_returns_env_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_from_environment`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | Verifying it needs no navigation or interaction: the criterion is about the unit and integration tiers themselves |
| 5 | A `BUILD_COMMIT` longer than 12 characters is returned as its first 12 | Unit | `test_get_build_commit_truncates_full_sha_to_12_characters`, `test_get_build_commit_keeps_exactly_12_characters`, `test_get_build_commit_treats_blank_as_unset`, `test_get_version_truncates_40_character_commit_to_12` | Verifying it needs no navigation or interaction: it is a string rule in the service, plus one router test end to end |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"` | covered at Unit, see Criterion coverage | Given the backend was built without BUILD_COMMIT, When a client requests GET /api/version, Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /openapi.json, Then VersionResponse lists version and commit as required strings |
| 4 | Set and unset paths tested | covered at Unit, see Criterion coverage | Given the backend test suite, When the version tests run, Then the run passes with the set and unset tests included |
| 5 | Longer than 12 characters returns the first 12 | covered at Unit, see Criterion coverage | Given the backend was built with a 40-character BUILD_COMMIT, When a client requests GET /api/version, Then commit is its first 12 characters |

## Manual verification plan
This feature has no UI. Every check below is an HTTP call against the backend container on `http://localhost:8010`, from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
Prerequisites: Docker running; stack built and started with `docker compose up -d --build backend db` (no `BUILD_COMMIT` exported).
1. Run `curl -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json`.
2. Read the body → exactly two keys, `version` (for example `"0.1.0"`, the value in `backend/pyproject.toml`) and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`
Prerequisites: as Criterion 1.
1. With no `BUILD_COMMIT` exported, run `curl -s http://localhost:8010/api/version` → `"commit":"unknown"`.
2. Rebuild with a value: `BUILD_COMMIT=abc123 docker compose up -d --build backend` → the backend restarts.
3. Run `curl -s http://localhost:8010/api/version` → `"commit":"abc123"` (shorter than 12, so unchanged).
4. Open `backend/app/routers/version.py` → it calls `get_build_commit()` and contains no commit string literal.

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/openapi.json` and find `components.schemas.VersionResponse` → `properties` has `version` and `commit`, both `"type":"string"`, and `required` lists both.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset paths
Prerequisites: `uv` installed; a PostgreSQL reachable on `DATABASE_URL` for the integration tier (see `docs/DEVELOPMENT.md`).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
3. Run `uv run --directory backend pytest -q -k "build_commit or commit" --collect-only` → the collected list includes `test_get_build_commit_returns_env_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_from_environment` and `test_get_version_reports_unknown_commit_when_build_commit_unset`.

### Criterion 5: a `BUILD_COMMIT` longer than 12 characters returns its first 12
Prerequisites: as Criterion 1.
1. Rebuild with a full sha: `BUILD_COMMIT=6a8a8182c0ffee1234567890abcdef1234567890 docker compose up -d --build backend` → the backend restarts.
2. Run `curl -s http://localhost:8010/api/version` → `"commit":"6a8a8182c0ff"` (exactly 12 characters).
3. Rebuild with a blank value: `BUILD_COMMIT="   " docker compose up -d --build backend`, then run `curl -s http://localhost:8010/api/version` → `"commit":"unknown"`.
4. Restore the default: `docker compose up -d --build backend` with `BUILD_COMMIT` unset → `"commit":"unknown"` again.
