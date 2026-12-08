# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> A small backend feature staged 2026-10-02 for sitting 2 of the 0.3.250 release run (Arm E, wave 1). Independent of TEST-08, so the first wave has two items that can run in parallel.
>
> **What:** A client can ask the API which build it is talking to.
>
> **Acceptance criteria**
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> **Notes:** Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete.
>
> Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable set at build time, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters, `commit` is its first 12 characters (tracker comment, see Re-Plan Feedback).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: folded into criterion 2. The truncation lives in the service layer (`get_build_commit()` in `backend/app/services/version_service.py`), not in config or the router; a value of 12 characters or fewer is returned verbatim, and `"unknown"` (7 characters) is never truncated. Covered by dedicated unit tests (40-char sha, exactly 12 chars, short value) and one integration test with a full 40-character sha. The comment also confirms the variable's name, `BUILD_COMMIT`, which the description leaves unnamed.
- Dispatch note (orchestrator, not a tracker or PR comment): a previous implementation (PR #94, later #1352) was reset off main by #1359 → Addressed by: this plan is written against main at cea85733. On that base `GET /api/version` exists from TEST-05 (`routers/version.py`, `schemas/version.py`, `services/version_service.py`) and returns only `{"version": ...}`; there is no `commit` field, no `BUILD_COMMIT` read anywhere in `backend/`, and no frontend code reading `commit`. The plan therefore extends the TEST-05 slice rather than creating a new router.
- Assumption (no comment covers it): the item's note says this feature "registers a router in `backend/app/main.py`". On current main the version router is already registered there (TEST-05), so `main.py` is **not** modified; registering it twice would mount the route twice. Recorded here so the main.py serialization warnings in `feature_map.md` (BUG-01, TEST-13, CHORE-06) can be read as not applying to this build.
- Assumption (no comment covers it): a `BUILD_COMMIT` that is set but blank or whitespace-only is treated as unset and yields `"unknown"`, the same rule `config.py` already applies to a blank `CORS_ORIGINS`. Surrounding whitespace on a non-blank value is stripped before truncation.
- Merged since the last plan: n/a (no `[merged-since]` lines in the dispatch; the previous implementation was reset, and this plan is written fresh against current main).

## Plan Overview
Backend-only extension of the existing TEST-05 version endpoint. A new `build_commit` setting in `backend/app/core/config.py` reads `BUILD_COMMIT` per call (the module's existing pattern), defaulting to `"unknown"` when unset or blank. A new `get_build_commit()` in the version service applies the 12-character truncation. `VersionResponse` gains a `commit: str` field, and the router fills it from the service. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container (blank when the host does not set it, so the `"unknown"` default stays in exactly one place, `config.py`), and `.env.example` documents the key. No database, no frontend, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): response gains `commit`. The router builds `VersionResponse(version=get_app_version(), commit=get_build_commit())` and holds no literal commit value.
- Config (`backend/app/core/config.py`): add `DEFAULT_BUILD_COMMIT = "unknown"` and a `_read_build_commit()` helper returning `os.environ.get("BUILD_COMMIT")` stripped, or `DEFAULT_BUILD_COMMIT` when unset or blank. Add `build_commit: str = field(default_factory=_read_build_commit)` to `Settings`, so it is read fresh per `get_settings()` call like `database_url` and `cors_origins` (coding_standards.md Section 5's invariant: every environment-read value in this settings module is read the same way, with a documented default). Update the module docstring to name TEST-09's addition.
- Service layer (`backend/app/services/version_service.py`): add `COMMIT_DISPLAY_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_DISPLAY_LENGTH]`. This is the single place the tracker comment's truncation rule lives. Module docstring names TEST-09. Docstrings on every new public function (project-standards Gate: ruff D101/D102/D103).
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str`; docstring updated to name both fields.
- Repository layer: none (no data access).
- Migrations: none.
- Deployment wiring: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}` with a one-line comment that the build or CI exports the sha and the app's own default applies when it is blank. `.env.example` gains a `# --- Build ---` block with `BUILD_COMMIT=` left empty and a comment saying CI passes the full 40-character sha and the API reports its first 12 characters, `"unknown"` when empty.
- `backend/app/main.py`: unchanged (the version router is already registered; see Re-Plan Feedback).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: none (no query parameters, no body)
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "3f9c2a7be41d"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`version` keeps its TEST-05 behaviour (installed `task-notes-backend` distribution version, `"unknown"` when not installed). `commit` is `BUILD_COMMIT` stripped and cut to its first 12 characters. Any other method on the path stays 405.

## Technology Selection
- `BUILD_COMMIT` setting: chose the standard library's `os.environ` read through the existing `Settings` dataclass `default_factory` pattern over adding `pydantic-settings` (not installed) or a build-time generated module, because the module already reads every environment value this way and a few lines cover it.
- Commit truncation: chose plain string slicing in the service over a Pydantic `constr(max_length=12)` or field validator, because a validator would reject or need custom code for a 40-character input, while the rule is "return the first 12", which slicing states directly.
- `commit` response field: chose a field on the existing `VersionResponse` Pydantic model (Pydantic is installed with FastAPI) over a new schema or a dict, because criterion 3 asks for a schema in `backend/app/schemas/` and the endpoint already has one.
- No new dependency, component or module is introduced; every change extends an existing TEST-05 or scaffold file.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit tests pinning `VersionResponse`'s two required string fields (criterion 3)
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios for the four criteria plus the truncation edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `Settings.build_commit` field read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_DISPLAY_LENGTH` and `get_build_commit()` with the 12-character truncation
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit=get_build_commit()` alongside `version`
- [B] backend/tests/unit/test_version_service_unit.py: add `get_build_commit()` tests (unset, blank, short, exactly 12, 40-character sha)
- [B] backend/tests/unit/test_config_unit.py: add `Settings.build_commit` resolution tests (set, unset)
- [B] backend/tests/integration/test_version_integration.py: add set, unset and truncated commit request tests; rename `test_get_version_returns_200_with_version_from_pyproject` to `test_get_version_returns_200_with_version_and_commit`, and update it and `test_get_version_answers_when_database_url_is_unset` to assert `commit` in the exact body and to `delenv("BUILD_COMMIT")` first, so a CI runner that exports `BUILD_COMMIT` cannot turn them red
- [B] docker-compose.yml: pass `BUILD_COMMIT` through to the backend container, blank by default
- [B] .env.example: document the `BUILD_COMMIT` key

No lockfile changes: the feature adds no dependency, so neither `backend/uv.lock` nor `package-lock.json` is touched.
No `README.md` or `docs/DEVELOPMENT.md` edit: `docs/DEVELOPMENT.md` already points readers to `.env.example` for environment keys, and this feature changes no project structure, dependency or test infrastructure; the one new key is documented in `.env.example` (listed above).
No E2E spec: no criterion needs navigation or interaction through the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_build_commit()` (unset, blank, short value, exactly 12 characters, 40-character sha truncated), `Settings.build_commit` resolution (set, unset), `VersionResponse` field contract (both fields required strings). All with `monkeypatch` on the environment; no database.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_version_service_unit.py`, `test_config_unit.py`, `test_version_schema_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` through `create_app()` and `TestClient`, with `BUILD_COMMIT` set to a distinctive value, unset, and set to a 40-character sha. Each test sets or deletes `BUILD_COMMIT` via `monkeypatch` itself (never relies on the runner's environment). The existing 405 test stays as the endpoint's error case.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion involves navigation or interaction through the UI; the feature has no frontend surface (testing_standards.md Section 6, fourth question asked per criterion, answered no for all four).
  - Directory: e2e/tests/ (no file for this feature)
  - File: none
- UAT scenarios: one per criterion plus the truncation edge case, as API-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}` | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `commit` comes from one declared source (`BUILD_COMMIT`, default `"unknown"`, first 12 characters), never a router literal | Unit | `test_get_build_commit_returns_unknown_when_env_unset`, `test_get_build_commit_returns_unknown_when_env_blank`, `test_get_build_commit_returns_short_value_verbatim`, `test_get_build_commit_keeps_exactly_12_characters`, `test_get_build_commit_truncates_full_sha_to_12_characters`, `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_get_version_truncates_full_sha_commit_to_12_characters` | verifying it needs no navigation or interaction: it is a configuration-resolution and service rule, asserted by resolution (a distinctive env value reaches the response) rather than by the fallback literal |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_requires_version_and_commit_strings`, `test_version_response_serializes_to_version_and_commit_only` | verifying it needs no navigation or interaction: it is a schema contract |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset`, `test_get_build_commit_returns_short_value_verbatim`, `test_get_build_commit_returns_unknown_when_env_unset` | verifying it needs no navigation or interaction: the criterion is about the unit and integration tiers themselves, so it is met by those tests existing and passing |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the response is 200 with string fields `version` and `commit` |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version is requested, Then `commit` is the sha's first 12 characters; Given BUILD_COMMIT is unset, Then `commit` is `unknown` |
| 3 | Response defined by a Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the running backend, When /openapi.json is read, Then the `VersionResponse` schema lists `version` and `commit` as required strings |
| 4 | Unit and integration tests cover set and unset commit paths | covered at Integration, see Criterion coverage | Given the backend test suite, When the version unit and integration tests run, Then they pass |

## Manual verification plan
This feature has no UI: every criterion is verified by an HTTP request or a test run, not by clicking through a screen. Each block below says so and gives the observable check.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: repository checked out on the feature branch, `uv` installed, `BUILD_COMMIT` not exported in your shell. No UI path exists; the check is the HTTP response.
1. In a terminal, run `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the log shows `Uvicorn running on http://127.0.0.1:8010` (a warning that DATABASE_URL is unset is expected and harmless here).
2. In a second terminal, run `curl -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
3. Read the body → it is exactly two keys, `version` with the value of `[project].version` in `backend/pyproject.toml` (e.g. `0.1.0`) and `commit` with a string value.

### Criterion 2: `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters), never a router literal
Prerequisites: the server from Criterion 1 stopped (Ctrl+C). No UI path exists; the check is the `commit` value under three environments.
1. Start the server with no `BUILD_COMMIT`: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then run `curl -s http://localhost:8010/api/version` → `commit` is `unknown`. Stop the server.
2. Start it with a short value: `BUILD_COMMIT=abc1234 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then `curl -s http://localhost:8010/api/version` → `commit` is `abc1234`. Stop the server.
3. Start it with a full 40-character sha: `BUILD_COMMIT=3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then `curl -s http://localhost:8010/api/version` → `commit` is `3f9c2a7be41d` (the first 12 characters only). Stop the server.
4. Start it with a blank value: `BUILD_COMMIT= uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, then `curl -s http://localhost:8010/api/version` → `commit` is `unknown`. Stop the server.
5. Open `backend/app/routers/version.py` → the handler calls `get_build_commit()` and contains no quoted commit string.
6. Optional, through Docker Compose: run `BUILD_COMMIT=3f9c2a7be41d0c5e8a6b9d2f1e4c7a0b5d8e3f6a docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `3f9c2a7be41d`; run `docker compose up -d --build backend` without the variable → `commit` is `unknown`.

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the server running as in Criterion 1 step 1. No UI path exists; the check is the generated OpenAPI document and the source file.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response schema is `VersionResponse` with `version` (string) and `commit` (string), both required.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: the run's Postgres reachable and its URL exported as `DATABASE_URL` (the integration tier skips locally without it; see docs/DEVELOPMENT.md).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` (substitute your own database port) → the run passes: no failed, errored or skipped test on its summary line, and the command exits 0.
3. Open `backend/tests/integration/test_version_integration.py` → `test_get_version_returns_commit_from_build_commit_env` (set path) and `test_get_version_returns_unknown_commit_when_build_commit_unset` (unset path) are both present.
