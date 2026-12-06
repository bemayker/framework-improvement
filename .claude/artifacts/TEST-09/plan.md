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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router. Per the tracker clarification: when `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: criterion 2 above carries it; `get_build_commit()` in the version service returns `value[:12]` (a module constant `BUILD_COMMIT_LENGTH = 12`), and unit plus integration tests cover 40 characters to 12, exactly 12, and shorter. The comment refines the description rather than contradicting it, so both are honoured.
- Comment thread read in full: 81 top-level comments over 4 pages (25, 25, 25, 6), none with threaded replies (every `reply_count` is 0). 80 are `mayker-dev:` framework notes (PR-opened notices from earlier runs and one implementation note), ignored as instructed; the single human comment is the one above, confirmed verbatim.
- Assumption (no comment covers it): `BUILD_COMMIT` is stripped of surrounding whitespace before use, and an empty or whitespace-only value counts as unset and yields `"unknown"`, so a CI step that exports an empty variable cannot produce `"commit": ""`.
- Assumption: no hex validation, lower-casing or other normalisation is applied beyond the strip and the 12-character cut; neither the description nor the comment asks for it (`user_story_alignment.md`, no gold plating).
- Assumption: the description's note that this item "registers a router in `backend/app/main.py`" is stale. TEST-05 already registers `app.routers.version` there (read in `backend/app/main.py`), so this plan extends the existing endpoint and does not touch `main.py`.
- Assumption: "set at build time" is met by reading the `BUILD_COMMIT` environment variable of the running process; `docker-compose.yml` passes it through from the host (`${BUILD_COMMIT:-unknown}`) and `.env.example` documents it. Wiring a CI workflow to export the sha is out of scope: no criterion asks for it, and CI workflows are owned by `/sync-project`.
- Merged since the last plan: n/a (fresh plan in this unit, branched from current main eb9841ae; no `[merged-since]` lines in the dispatch).

## Plan Overview
Backend only. Extend the existing TEST-05 version endpoint so its response carries a `commit` field next to `version`. The value is declared once, in the settings module (`backend/app/core/config.py`), read per call from the `BUILD_COMMIT` environment variable like every other environment-dependent setting there, defaulting to `"unknown"`. The version service exposes `get_build_commit()`, which applies the 12-character cut from the tracker clarification. The router fills the existing `VersionResponse` schema, which gains `commit: str`. `docker-compose.yml` passes `BUILD_COMMIT` into the backend container and `.env.example` documents it. No database, no migration, no frontend change, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05) now returns `version` and `commit`. No new endpoint, no router registration change.
- Service layer: `backend/app/services/version_service.py` gains `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`, which reads `get_settings().build_commit` on every call (never at import, so a changed environment is honoured by the session-scoped test client) and returns its first 12 characters. Values of 12 characters or fewer, including the `"unknown"` default, are returned unchanged.
- Settings: `backend/app/core/config.py` gains `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (strip `BUILD_COMMIT`; blank or unset gives the default) and a `build_commit: str` field on `Settings` with `default_factory=_read_build_commit`, following the `cors_origins` pattern already there, so the module keeps reading every environment-dependent value the same way (`coding_standards.md` Section 5's invariant). The tests assert the resolution from a set `BUILD_COMMIT`, not only the `"unknown"` fallback literal, per the same section.
- Router: `backend/app/routers/version.py` returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No literal commit string in the router.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str`.
- Repository layer: none (no data access).
- Migrations: none.
- Container wiring: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`; `.env.example` gains a commented `BUILD_COMMIT=` entry explaining CI passes the full 40-character sha and the API reports its first 12.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no query parameters.
- Response: 200, `application/json`, body defined by `VersionResponse` in `backend/app/schemas/version.py`:
  - `version` (string): installed distribution version, unchanged from TEST-05.
  - `commit` (string): first 12 characters of `BUILD_COMMIT` (whitespace stripped), or `"unknown"` when unset or blank.
- Example with `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8`: `{"version": "0.1.0", "commit": "3f9c2ab71d04"}`
- Example with `BUILD_COMMIT` unset: `{"version": "0.1.0", "commit": "unknown"}`
- Errors: none reachable beyond the framework's own 405 on a non-GET method (existing test).

## Technology Selection
- Reading `BUILD_COMMIT`: chose the standard library `os.environ.get` inside the existing dataclass `Settings` over adding `pydantic-settings` (not installed) or a new config module, because the settings module already reads every environment value this way.
- Truncation to 12 characters: chose a plain string slice (`value[:12]`) over any helper or dependency; no alternative is needed.
- Response field: chose to extend the existing Pydantic `VersionResponse` (Pydantic already installed via FastAPI) over a new schema, because criterion 3 asks for a schema in `backend/app/schemas/` and one already serves this endpoint.
- No net-new component, module or dependency is introduced; every change extends an existing file.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus the 40-to-12 edge case
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `build_commit` settings field
- [B] backend/app/services/version_service.py: add `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: fill `commit` from `get_build_commit()`
- [B] docker-compose.yml: pass `BUILD_COMMIT` (default `unknown`) into the backend service environment
- [B] .env.example: document the optional `BUILD_COMMIT` key
- [B] backend/tests/unit/test_config_unit.py: unit tests for the `build_commit` setting (set, unset, blank, stripped)
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` (40 to 12, exactly 12, shorter, unset default)
- [B] backend/tests/integration/test_version_integration.py: update the two exact-body assertions to include `commit`, add set and unset commit request tests and the OpenAPI schema test

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: README line 70 already describes `.env.example` as carrying an optional `BUILD_COMMIT`, and project structure, test infrastructure and dependencies are unchanged. `backend/app/main.py` is not modified: TEST-05 already registers the version router. No E2E spec is produced: no criterion involves the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: the `build_commit` setting in `backend/app/core/config.py` (env set, unset, blank, surrounding whitespace) and `get_build_commit()` in the version service (settings mocked via `monkeypatch` on `BUILD_COMMIT`: 40 characters cut to 12, exactly 12 unchanged, shorter unchanged, unset gives `"unknown"`).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_config_unit.py`, `test_version_service_unit.py`)
- Integration tests: real HTTP request/response cycle through `TestClient` on `GET /api/version` with `BUILD_COMMIT` set (short value verbatim, 40-character sha cut to 12) and unset (`"unknown"`); the existing 200 tests assert the full two-field body; the OpenAPI document declares `VersionResponse` with both fields. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: not warranted for this item. E2E is enabled in CLAUDE.md, but no criterion involves navigation or interaction through the UI (the endpoint has no frontend consumer in this item), so every criterion is covered at unit or integration tier.
  - Directory: e2e/tests/
  - File: none for this item (would be TEST-09_version_build_commit.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus the 40-to-12 edge case, verified through HTTP requests, not the browser.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters when longer), never a router literal | Integration | `test_get_version_returns_build_commit_from_environment`, `test_get_version_truncates_40_character_build_commit_to_12`, `test_get_version_returns_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a settings-to-response behaviour, shown by the body changing with the environment |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_declares_version_response_with_version_and_commit` | verifying it needs no navigation or interaction: it is a schema declaration read off the OpenAPI document |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_settings_build_commit_reads_environment_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_settings_build_commit_strips_surrounding_whitespace`, `test_get_build_commit_truncates_40_character_value_to_first_12`, `test_get_build_commit_returns_exactly_12_characters_unchanged`, `test_get_build_commit_returns_shorter_value_unchanged`, `test_get_build_commit_returns_unknown_when_unset` | verifying it needs no navigation or interaction: it is the test suite itself (the set and unset integration paths are the row 2 tests) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` comes from `BUILD_COMMIT`, default `"unknown"`, cut to 12 | covered at Integration, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When a client requests GET /api/version, Then commit equals the sha's first 12 characters; Given BUILD_COMMIT is unset, Then commit is "unknown" |
| 3 | Body defined by a Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /openapi.json, Then VersionResponse declares version and commit as required strings |
| 4 | Unit and integration tests cover set and unset paths | covered at Unit, see Criterion coverage | Given the repository checkout, When the version and config test files run, Then the run passes |

## Manual verification plan
This item has no UI: every criterion is verified through HTTP requests and the test suite, so each step below names the terminal command and the response to read.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
Prerequisites: the stack is up with `docker compose up -d --build` from the repository root, with no `BUILD_COMMIT` exported in the shell.
1. In a terminal, run `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8010/api/version` → prints `200`.
2. Run `curl -s http://localhost:8010/api/version` → prints a JSON object with exactly two keys, `version` (for example `0.1.0`, matching `[project].version` in `backend/pyproject.toml`) and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer
Prerequisites: as for Criterion 1.
1. With `BUILD_COMMIT` unset, run `curl -s http://localhost:8010/api/version` → the `commit` value is `unknown`.
2. Stop the backend, then start it with a full sha: `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up -d backend` → the backend container restarts.
3. Run `curl -s http://localhost:8010/api/version` → the `commit` value is `3f9c2ab71d04` (12 characters, the sha's first 12).
4. Restart with a short value: `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → the `commit` value is `abc1234`, unchanged.
5. Open `backend/app/routers/version.py` → it contains no commit string literal; `commit` is filled from `get_build_commit()`.

### Criterion 3: the body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack is up.
1. Open `http://localhost:8010/docs` in a browser → the `GET /api/version` operation shows a 200 response of schema `VersionResponse`.
2. Expand `VersionResponse` in the Schemas section → it lists `version` and `commit`, both `string` and required.
3. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a checkout of the branch, `uv` installed.
1. Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test names in the run's verbose output (`-v`) → both a set-commit test (for example `test_get_version_returns_build_commit_from_environment`) and an unset-commit test (`test_get_version_returns_unknown_commit_when_build_commit_unset`) are present at integration level, and the `test_settings_build_commit_*` and `test_get_build_commit_*` tests at unit level.

## Scope changes

- 2026-12-06 BUILD_COMMIT is stripped of surrounding whitespace and a blank value counts as unset ("unknown"), in backend/app/core/config.py `_read_build_commit()`. Reason: the item and tracker comment do not cover it; a CI step exporting an empty variable must not yield `"commit": ""`.
- 2026-12-06 No hex validation, lower-casing or other normalisation of BUILD_COMMIT beyond the strip and the 12-character cut (backend/app/services/version_service.py). Reason: neither the description nor the comment asks for it; no gold plating.
- 2026-12-06 backend/app/main.py is left untouched. Reason: TEST-05 already registers the version router, so the item's note about registering a router is stale.
