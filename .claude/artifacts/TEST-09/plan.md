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
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the description names no truncation, so the comment overrides it. `get_build_commit()` in the service layer returns `value[:12]`; a value of 12 characters or fewer is returned unchanged. Covered by `test_get_build_commit_truncates_full_sha_to_first_12_characters`, `test_get_build_commit_keeps_value_of_12_characters_or_fewer_unchanged` and the integration test `test_get_version_returns_truncated_commit_when_build_commit_is_full_sha`.
- Assumption (planner): the environment variable is named `BUILD_COMMIT`. The tracker comment uses that name and `README.md` line 70 already documents "optional BUILD_COMMIT" in `.env.example`, while `.env.example` itself does not carry it yet. This plan adds it there, closing that doc drift.
- Assumption (planner): a `BUILD_COMMIT` that is set but blank or whitespace-only is treated as unset and yields `"unknown"`, the same blank-as-unset rule `_read_cors_origins` already applies in `backend/app/core/config.py`. Surrounding whitespace is stripped before truncation. An empty `commit` string tells a client nothing, which is what `"unknown"` exists to say.
- Assumption (planner): the truncation lives in the service (business rule), and the raw value lives in `Settings` (the one declared source), so the router carries no literal and no logic.
- Plan base: main at 9246572fff71f8896a85067f19c33dd8e4b5e37d (after sandbox reset #1203). Read as it stands now: TEST-05's `GET /api/version` router, service and schema already exist and the router is already registered in `backend/app/main.py`. No earlier TEST-09 code is present. Merged-since check: n/a (fresh plan on the reset base).

## Plan Overview
Extend the existing TEST-05 version endpoint with a `commit` field. Backend only, three layers:
- `core/config.py`: `Settings.build_commit` read per call from `BUILD_COMMIT`, blank treated as unset, default `"unknown"` (the one declared source, same `default_factory` pattern as `database_url` and `cors_origins`).
- `services/version_service.py`: `get_build_commit()` returns the configured value cut to its first 12 characters.
- `schemas/version.py`: `VersionResponse` gains `commit: str`.
- `routers/version.py`: passes `commit=get_build_commit()` into the response.
- Run configuration: `.env.example` documents `BUILD_COMMIT`; `docker-compose.yml` passes it through to the backend container.

**`backend/app/main.py` is NOT touched by TEST-09.** The version router is already registered there (`app.include_router(version_router)`, from TEST-05) and adding a response field needs no registration change. The map row's "registers a router in main.py" note predates the reset and does not hold on the current base. BUG-01 may edit `main.py` freely in parallel without a conflict from this item.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE, and this item renders no UI)

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05) now returns `version` and `commit`. No new endpoint, no new router.
- Config: `backend/app/core/config.py` adds `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper returning `os.environ.get("BUILD_COMMIT", "").strip() or DEFAULT_BUILD_COMMIT`, and the field `build_commit: str = field(default_factory=_read_build_commit)`. Read per call, matching the module's existing pattern, so tests can `monkeypatch` the variable without rebuilding the app.
- Service layer: `backend/app/services/version_service.py` adds `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`. `"unknown"` (7 characters) passes through unchanged. One-line docstring per the project's docstring gate.
- Router: `backend/app/routers/version.py` returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No literal commit string anywhere in the router.
- Schema: `backend/app/schemas/version.py` `VersionResponse` adds `commit: str`.
- Repository layer: none (no data access).
- Migrations: none.
- Run configuration: `.env.example` gains a commented `BUILD_COMMIT=` line under a new `# --- Build ---` heading (blank, so local runs report `"unknown"`); `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}`, so the value reaches the container. The `"unknown"` default stays in exactly one place, `config.py` (coding_standards.md Section 5, one value one source): compose passes blank, never a second default.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: none
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`version` behaviour is unchanged from TEST-05. `commit` is at most 12 characters.

## Technology Selection
- Reading `BUILD_COMMIT`: chose the standard library `os.environ` inside the existing `Settings` dataclass over adding `pydantic-settings` (not installed), because the module already reads every other value this way and a new dependency for one variable is what the ladder forbids.
- Truncation to 12 characters: chose a stdlib string slice over any helper or dependency; no alternative is warranted.
- Response field: chose to extend the existing Pydantic `VersionResponse` (installed dependency, already the schema of this endpoint) over a new schema.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit test that `VersionResponse` declares `version` and `commit` as required string fields (criterion 3)
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, UAT Generation ENABLED
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit`
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH` and `get_build_commit()`
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit=get_build_commit()` in the response
- [B] backend/tests/unit/test_config_unit.py: tests for `build_commit` set, unset and blank
- [B] backend/tests/unit/test_version_service_unit.py: tests for `get_build_commit()` set, truncated, short and unset
- [B] backend/tests/integration/test_version_integration.py: set and unset commit HTTP tests; existing exact-body assertions updated to the two-field body with `BUILD_COMMIT` pinned per test
- [B] .env.example: document `BUILD_COMMIT` (blank by default)
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-}` to the backend service

`backend/app/main.py` is deliberately absent: the version router is already registered (see Plan Overview).
No dependency changes, so no lockfile entry.
No `[Docs]` entry: `README.md` line 70 already describes `.env.example` as carrying an optional `BUILD_COMMIT`, which this item makes true, and `docs/DEVELOPMENT.md` defers env files to the README; neither needs an edit.
No `[D]` entry: no criterion requires UI navigation or interaction, so no E2E spec is written (see Criterion coverage).

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (set, unset, blank); `get_build_commit()` (configured value, 40-char sha truncated to 12, short value unchanged, unset gives `"unknown"`), with `get_settings` or the env monkeypatched; `VersionResponse` field contract.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/version` through `TestClient` with `BUILD_COMMIT` set to a full sha, set to a short value, and unset. Every test that asserts the body pins `BUILD_COMMIT` with `monkeypatch.setenv` or `monkeypatch.delenv`, because CI may export a real sha (tracker comment) and an unpinned exact-body assertion would then fail only in CI. The existing `test_get_version_returns_200_with_version_from_pyproject` and `test_get_version_answers_when_database_url_is_unset` are updated to that pinned two-field body.
  - Directory: backend/tests/integration/
- E2E tests: none written. E2E is ENABLED, but no criterion needs navigation or interaction through the UI (backend-only item, no UI change), so every criterion is covered at unit or integration level.
  - Directory: e2e/tests/
  - File: none for this item (would be TEST-09_version_build_commit.spec.ts)
- UAT scenarios: one scenario per criterion plus an edge-case scenario (full 40-character sha is truncated to 12), API-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_returns_commit_from_build_commit_env` | verifying it needs no navigation or interaction: it is an HTTP response shape, asserted through the router |
| 2 | `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters only, never a router literal | Unit | `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_truncates_full_sha_to_first_12_characters`, `test_get_build_commit_keeps_value_of_12_characters_or_fewer_unchanged` | verifying it needs no navigation or interaction: it is a configuration and truncation rule |
| 3 | Response body is a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_declares_version_and_commit_string_fields` | verifying it needs no navigation or interaction: it is a schema contract |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_truncated_commit_when_build_commit_is_full_sha`, `test_get_version_returns_unknown_commit_when_build_commit_unset`, `test_get_build_commit_returns_configured_value`, `test_get_build_commit_returns_unknown_when_build_commit_unset` | verifying it needs no navigation or interaction: set and unset paths are environment states, exercised at unit and HTTP level |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running When a client sends GET /api/version Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha When GET /api/version Then commit equals its first 12 characters; Given BUILD_COMMIT is unset Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document at /openapi.json When the VersionResponse schema is read Then it requires version and commit, both strings |
| 4 | Tests cover set and unset paths | covered at Integration, see Criterion coverage | Given the backend test suite When the version tests run Then the run passes |

## Manual verification plan
No criterion has a UI: this item is backend only, so every block below is verified through the HTTP API and the test runner rather than through a screen.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings
Prerequisites: a terminal at the repository root; port 8010 free; `uv` installed.
1. Run `BUILD_COMMIT=abc1234 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the log ends with `Uvicorn running on http://127.0.0.1:8010` (a DATABASE_URL warning is expected and harmless).
2. In a second terminal run `curl -i http://localhost:8010/api/version` → status line `HTTP/1.1 200 OK`, `content-type: application/json`, body `{"version":"0.1.0","commit":"abc1234"}` (the version is whatever `backend/pyproject.toml` `[project].version` reads).
3. Stop the server with Ctrl+C.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters only
Prerequisites: as Criterion 1, server stopped.
1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → server starts.
2. Run `curl -s http://localhost:8010/api/version` → `commit` is `"0123456789ab"` (exactly 12 characters), not the full 40.
3. Stop the server, then start it with no variable: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` (and confirm `echo $BUILD_COMMIT` prints an empty line first) → server starts.
4. Run `curl -s http://localhost:8010/api/version` → `commit` is `"unknown"`.
5. Stop the server, start it with `BUILD_COMMIT="   "` in front of the same command, and curl again → `commit` is `"unknown"`.
6. Open `backend/app/routers/version.py` → it contains no quoted commit value; the commit comes from `get_build_commit()`.

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
Prerequisites: server running as in Criterion 1 step 1.
1. Run `curl -s http://localhost:8010/openapi.json` and find `components.schemas.VersionResponse` → it lists `version` and `commit`, both `"type": "string"`, both in `required`.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a PostgreSQL instance reachable per `CLAUDE.md` Backing Services, with `DATABASE_URL` exported (the integration suite's conftest needs it).
1. Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/unit/test_version_schema_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
3. Run `uv run --directory backend pytest -q -k "build_commit or commit"` → the selected tests include both a set and an unset case at each tier, and the run passes with exit code 0.

## Scope changes

- 2026-12-05 Criterion 2 gains the tracker comment's rule that a `BUILD_COMMIT` longer than 12 characters is returned as its first 12, implemented in backend/app/services/version_service.py and asserted in backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py. Reason: the tracker comment is later than the description and overrides it, and CI passes a full 40-character sha.
- 2026-12-05 A `BUILD_COMMIT` that is set but blank or whitespace-only is read as unset and yields `"unknown"`, with surrounding whitespace stripped before truncation, in backend/app/core/config.py and asserted in backend/tests/unit/test_config_unit.py. Reason: criterion 2 names only the set and unset paths, an empty `commit` tells a client nothing, and `_read_cors_origins` in the same module already treats blank as unset.
- 2026-12-05 `.env.example` and `docker-compose.yml` are modified although no criterion names them: `.env.example` documents a blank `BUILD_COMMIT`, and `docker-compose.yml` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}` to the backend service with no second default. Reason: without the pass-through the declared source never reaches the container the project runs, and README.md line 70 already describes `.env.example` as carrying an optional `BUILD_COMMIT`.
- 2026-12-05 "Set at build time" in criterion 2 is read as a process environment variable resolved per call in backend/app/core/config.py and supplied by whoever starts the container through docker-compose.yml, with no Dockerfile build argument baked into the image. Reason: the smallest reading that satisfies the criterion, matching how the module reads every other value; baking it in is a follow-up change if a deploy needs it.
