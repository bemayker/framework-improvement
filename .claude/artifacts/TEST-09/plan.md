# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> A client can ask the API which build it is talking to.
>
> Acceptance criteria (ClickUp task 123k99cwybk):
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> Notes: Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete. Depends on: TEST-01.

## Acceptance Criteria
- [ ] `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters only its first 12 are returned (tracker comment, below).
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the variable is named `BUILD_COMMIT` (the description left the name open, the comment fixes it), the service layer truncates any value longer than 12 characters to its first 12 and returns a value of 12 or fewer unchanged, criterion 2 above carries the rule, and the Criterion coverage table names a unit test at the boundary (12 and 13 characters) plus an integration test that sends a full 40-character sha. Assumption recorded: CI wiring of the sha is context, not scope; this item does not edit any CI workflow.
- Merged since the last plan: n/a (fresh plan, plan base 1b2117a2 is current main).
- Assumption (no comment covers it): a `BUILD_COMMIT` that is set but empty or whitespace-only is treated as unset and reports `"unknown"`, matching how `CORS_ORIGINS` treats a blank value in `backend/app/core/config.py`. Surrounding whitespace on a non-blank value is stripped before truncation.
- Correction to the item's Notes and the feature map row: `GET /api/version` already exists (TEST-05: `backend/app/routers/version.py`, `services/version_service.py`, `schemas/version.py`), and `backend/app/main.py` already registers `version_router` (line 56). This item therefore **extends** the existing endpoint and **does not touch `backend/app/main.py`**. Building a second version router would duplicate the route.

## Plan Overview
Backend only. Extend the existing TEST-05 version endpoint with a `commit` field:

1. `backend/app/core/config.py`: `Settings` gains `build_commit: str`, read per call from `BUILD_COMMIT` (stripped; blank or unset gives the documented default `"unknown"`). This is the one declared source.
2. `backend/app/services/version_service.py`: new `get_build_commit()` reads `get_settings().build_commit` and returns its first 12 characters when longer than 12 (constant `COMMIT_DISPLAY_LENGTH = 12`).
3. `backend/app/schemas/version.py`: `VersionResponse` gains `commit: str`.
4. `backend/app/routers/version.py`: returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No literal commit string in the router.
5. `docker-compose.yml` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}` to the backend service and `.env.example` documents it, so the deployed stack can actually receive the value. The compose default is deliberately empty, not `unknown`: the `"unknown"` default lives only in `config.py`, which maps blank to it (`coding_standards.md` Section 5: one value, one source; read from the environment with a documented default).

`backend/app/main.py`: **not modified** (the router is already registered). Explicit for scheduling against BUG-01 and CHORE-06.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05), response extended with `commit`.
- Service layer: `version_service.get_build_commit() -> str`: reads `get_settings().build_commit` at call time (never cached at import, so a test's `monkeypatch.setenv` is seen by the session-scoped `client` fixture), returns `value[:COMMIT_DISPLAY_LENGTH]` when `len(value) > COMMIT_DISPLAY_LENGTH`, otherwise `value`. Module docstring updated to name TEST-09 and why the value is truncated (CI passes a full 40-character sha; clients get the 12-character short form). `get_app_version()` unchanged.
- Settings: `config.py` adds `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (`(os.environ.get("BUILD_COMMIT") or "").strip() or DEFAULT_BUILD_COMMIT`) and a `build_commit: str = field(default_factory=_read_build_commit)` field, the same per-call pattern as `database_url` and `cors_origins`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters.
- Response: 200, `application/json`, schema `VersionResponse` (`backend/app/schemas/version.py`):

```json
{"version": "0.1.0", "commit": "1b2117a2a35e"}
```

  With `BUILD_COMMIT` unset or blank: `{"version": "0.1.0", "commit": "unknown"}`. With `BUILD_COMMIT=abc1234`: `"commit": "abc1234"`. With a 40-character sha: its first 12 characters.
- Errors: `POST /api/version` stays 405 (existing behaviour, existing test).

## Technology Selection
- Commit source (`BUILD_COMMIT` read in `Settings`): chose the standard library `os.environ` inside the existing `Settings` dataclass over adding `pydantic-settings` (not installed) or reading git at runtime (`subprocess` plus `git rev-parse`, which fails in the container where no `.git` exists), because the project's settings module already reads every deployment-dependent value this way.
- Truncation: plain string slicing (stdlib) over any helper; no alternative needed.
- No new dependency, component or module: every change extends an existing TEST-05 file.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the truncation edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below.
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit` read per call from `BUILD_COMMIT`.
- [B] backend/app/services/version_service.py: `COMMIT_DISPLAY_LENGTH = 12` and `get_build_commit()`; module docstring names TEST-09.
- [B] backend/app/schemas/version.py: `VersionResponse.commit: str`.
- [B] backend/app/routers/version.py: pass `commit=get_build_commit()` into the response; docstring names TEST-09.
- [B] docker-compose.yml: backend service `environment` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}` (empty default; `config.py` owns the `unknown` fallback).
- [B] .env.example: documented `BUILD_COMMIT=` line (optional, full sha accepted, first 12 characters reported, unset means `unknown`).
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()`.
- [B] backend/tests/unit/test_config_unit.py: unit tests for `Settings.build_commit`.
- [B] backend/tests/integration/test_version_integration.py: existing exact-body assertions updated to include `commit`; new set, unset and truncation tests plus the schema test.

`backend/app/main.py` is NOT in this manifest: the version router is already registered there by TEST-05, so TEST-09 does not touch it and does not need to be serialized against BUG-01 or CHORE-06 on that file.
No dependency changes, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is regenerated.
No `[Docs]` entry: `README.md` line 70 already describes `.env.example` as carrying an optional `BUILD_COMMIT`, and `docs/DEVELOPMENT.md` has no environment-variable reference that would need the new variable; the project structure, dependencies and test infrastructure are unchanged.
No E2E spec: no criterion requires UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_build_commit()` set, unset, blank, exactly 12 characters, 13 characters and a 40-character sha; `Settings.build_commit` reads `BUILD_COMMIT` per call and falls back to `"unknown"`. Settings are exercised through `monkeypatch.setenv` and `monkeypatch.delenv`; the service tests patch the environment, never the router.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_version_service_unit.py`, `test_config_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` via the session `client` fixture with `BUILD_COMMIT` set, unset and set to a 40-character sha; the OpenAPI schema names `VersionResponse` with `version` and `commit` string properties; existing TEST-05 tests updated so their exact-body assertions include `commit` (with `BUILD_COMMIT` deleted, so they expect `"unknown"`).
  - Directory: backend/tests/integration/
- E2E tests: not warranted. The feature has no user-facing criterion involving navigation or interaction (`testing_standards.md` Section 6, fourth question asked per criterion); no frontend code changes and no frontend reads `commit` yet.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus the 40-character truncation edge case, as HTTP-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit_fields` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters when longer) | Unit | `test_get_build_commit_returns_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_build_commit_returns_unknown_when_blank`, `test_get_build_commit_keeps_value_of_exactly_twelve_characters`, `test_get_build_commit_truncates_value_longer_than_twelve_characters`, `test_settings_build_commit_reads_environment`, `test_settings_build_commit_defaults_to_unknown` | verifying it needs no navigation or interaction: it is a settings and service rule |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_version_response_schema_has_version_and_commit` | verifying it needs no navigation or interaction: it is the published API schema |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_reports_build_commit_when_set`, `test_get_version_reports_unknown_commit_when_unset`, `test_get_version_truncates_full_sha_to_twelve_characters` | verifying it needs no navigation or interaction: it is the router reading the environment end to end (the unit half is row 2) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `unknown`, 12-character cap | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is unset, When I GET /api/version, Then commit is "unknown"; Given BUILD_COMMIT is a 40-character sha, Then commit is its first 12 characters |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /openapi.json, Then VersionResponse lists version and commit as strings |
| 4 | Tests cover set and unset paths | covered at Integration, see Criterion coverage | Given the backend test suite, When I run the version tests, Then they pass |

## Manual verification plan
This feature has no UI: every criterion is verified through HTTP and the test suite. Run the commands from the repository root with the backend on the host at port 8010 unless stated.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
Prerequisites: the stack is up (`docker compose up -d --build`), `BUILD_COMMIT` not set in your shell or `.env`.
1. Run `curl -s -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the body is `{"version":"0.1.0","commit":"unknown"}` (the version is whatever `backend/pyproject.toml` `[project].version` says).
2. Open `http://localhost:8010/api/version` in a browser → the same JSON is shown, with exactly the two keys `version` and `commit`.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer
Prerequisites: the stack from Criterion 1 is running.
1. Run `BUILD_COMMIT=abc1234 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → `commit` is `abc1234`.
3. Run `BUILD_COMMIT=1b2117a2a35e0a2cafb6223fdbed8c26b06a9673 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `1b2117a2a35e` (the first 12 characters only).
4. Run `docker compose up -d backend` with `BUILD_COMMIT` unset, then `curl -s http://localhost:8010/api/version` → `commit` is `unknown` again.
5. Open `backend/app/routers/version.py` → it contains no literal commit value; it calls `get_build_commit()`.

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack is running.
1. Open `http://localhost:8010/docs` → the `GET /api/version` operation's 200 response shows the schema `VersionResponse`.
2. Expand `VersionResponse` under Schemas → it lists `version` (string, required) and `commit` (string, required).
3. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a database reachable at `DATABASE_URL` (for the integration tier, per `docs/DEVELOPMENT.md`).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` → the run passes: the summary line reports no failed or errored test and the command exits 0.
2. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0.
3. Read the test names in those files → `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset` are present.
