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
- [ ] 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the environment variable is named `BUILD_COMMIT`, and `get_build_commit()` in `backend/app/services/version_service.py` returns its first 12 characters (`BUILD_COMMIT_LENGTH = 12`) when it is longer; a value of 12 characters or fewer, including the default `"unknown"`, is returned unchanged. Assumptions recorded (the comment is silent on them): surrounding whitespace is stripped before the length rule, a blank or whitespace-only value counts as unset and gives `"unknown"`, and no hex validation or lower-casing is applied. This is the only human comment on the ticket; every other comment (16 on the older pages, 50 newer ones read by the session) is a framework `mayker-dev:` note and carries no requirement.
- Assumption (feature notes): the notes say this item "registers a router in `backend/app/main.py`". TEST-05 (complete) already created `backend/app/routers/version.py` and registered it in `create_app()`, so this plan extends that router, schema and service in place and does **not** modify `main.py`. Adding a second `/api/version` router would shadow or duplicate the existing route.

## Plan Overview
Extend the existing `GET /api/version` endpoint (TEST-05) with a `commit` field. The value has one declared source: the `BUILD_COMMIT` environment variable, read in the settings module `backend/app/core/config.py` alongside the other environment-read values (`DATABASE_URL`, `CORS_ORIGINS`), stripped, with a documented default of `"unknown"` when unset or blank. The version service exposes `get_build_commit()`, which applies the 12-character rule from the tracker clarification. The router calls the service, never a literal. `VersionResponse` in `backend/app/schemas/version.py` gains `commit: str`. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container with the same default, and `.env.example` documents the key. Backend only; no database, no frontend, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): the handler returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No new route, no change to `backend/app/main.py`.
- Settings (`backend/app/core/config.py`): add `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper returning `os.environ.get("BUILD_COMMIT", "").strip() or DEFAULT_BUILD_COMMIT`, and a `build_commit: str = field(default_factory=_read_build_commit)` field on `Settings`, read per call exactly like `cors_origins`. This is the one declared source criterion 2 asks for, and it keeps the settings module's invariant that every environment-varying value is read from the environment with a documented default.
- Service layer (`backend/app/services/version_service.py`): add `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:BUILD_COMMIT_LENGTH]`. Slicing leaves values of 12 characters or fewer, including `"unknown"`, unchanged. Module docstring names TEST-09 as well as TEST-05.
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str`; docstring updated.
- Repository layer: none (no data access).
- Migrations: none.
- Run configuration: `docker-compose.yml` backend service `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}` (same pattern as `CORS_ORIGINS`), and `.env.example` gains a commented `BUILD_COMMIT` entry explaining that CI or the build passes the full sha and the API reports its first 12 characters.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no query parameters
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`version` keeps TEST-05's behaviour (installed package metadata, `"unknown"` fallback). `POST /api/version` still answers 405.

## Technology Selection
- `BUILD_COMMIT` reading: chose the standard library's `os.environ` inside the existing `Settings` dataclass over adding `pydantic-settings` (not installed) or reading git at runtime (`git rev-parse` needs a `.git` directory the container does not have); the settings module already reads every other environment value this way.
- Truncation to 12 characters: chose a plain string slice over any helper or dependency; no alternative is needed.
- No new dependency, component or module is introduced: every change extends an existing file.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (40-character sha truncated to 12)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-09/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit` read from `BUILD_COMMIT` per call
- [B] backend/app/services/version_service.py: `BUILD_COMMIT_LENGTH = 12` and `get_build_commit()`
- [B] backend/app/schemas/version.py: `VersionResponse.commit: str`
- [B] backend/app/routers/version.py: handler fills `commit` from `get_build_commit()`; docstring names TEST-09
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` (set, unset, blank, longer than 12, exactly 12, shorter)
- [B] backend/tests/unit/test_config_unit.py: unit tests for `Settings.build_commit` (set, unset, blank, whitespace stripped)
- [B] backend/tests/integration/test_version_integration.py: existing exact-body assertions updated for `commit` (with `BUILD_COMMIT` deleted for determinism), plus set-path, unset-path and OpenAPI schema tests
- [B] docker-compose.yml: backend `environment:` passes `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`
- [B] .env.example: documents the `BUILD_COMMIT` key

No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: both point to `.env.example` for environment keys, which this plan updates, and the project structure, test infrastructure and run commands are unchanged. No E2E spec is produced (see Criterion coverage), so no `[D]` entry exists.

## Testing Strategy
- Unit tests: `get_build_commit()` in the service layer (set to a 40-character sha gives its first 12, exactly 12 unchanged, shorter unchanged, unset gives `"unknown"`, blank gives `"unknown"`), using `monkeypatch.setenv` / `delenv` on `BUILD_COMMIT`; `Settings.build_commit` in the settings module (set, unset, blank, surrounding whitespace stripped).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_version_service_unit.py`, `test_config_unit.py`)
- Integration tests: the full HTTP cycle on `GET /api/version` through the session `client` fixture: 200 with both keys and string values; `BUILD_COMMIT` set to a 40-character sha gives the first 12 in the body; `BUILD_COMMIT` unset gives `"unknown"`; the OpenAPI document's `VersionResponse` declares `version` and `commit` as required strings. The two existing TEST-05 tests asserting the exact body `{"version": ...}` are updated to include `commit`, deleting `BUILD_COMMIT` first so they stay deterministic in any environment. No database is needed: the lifespan skips schema setup when `DATABASE_URL` is unset.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion involves navigation or interaction through the UI; the feature has no frontend.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one Gherkin scenario per criterion plus the truncation edge case, expressed as HTTP requests against the running backend.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router response, checked over the real HTTP cycle |
| 2 | `commit` comes from one declared source (env var, default `"unknown"`), never a router literal | Integration | `test_get_version_reports_first_12_characters_of_build_commit`, `test_get_version_reports_unknown_commit_when_build_commit_unset`, `test_settings_build_commit_reads_environment_value`, `test_settings_build_commit_defaults_to_unknown_when_unset` | verifying it needs no navigation or interaction: changing only the environment variable changes the response, which proves the router holds no literal |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_declares_version_response_with_version_and_commit` | verifying it needs no navigation or interaction: the generated OpenAPI document exposes the schema FastAPI built from `VersionResponse` |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_get_build_commit_returns_first_12_characters_when_longer`, `test_get_build_commit_returns_value_unchanged_when_exactly_12`, `test_get_build_commit_returns_shorter_value_unchanged`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_build_commit_returns_unknown_when_blank`, `test_settings_build_commit_strips_surrounding_whitespace`, `test_get_version_reports_first_12_characters_of_build_commit`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a statement about the test suite, met by the unit service tests plus the integration set and unset tests |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string `version` and `commit` |
| 2 | `commit` from one declared env var, default `"unknown"` | covered at Integration, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version, Then `commit` is its first 12 characters; Given BUILD_COMMIT is unset, Then `commit` is "unknown" |
| 3 | Response defined by a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client reads /openapi.json, Then VersionResponse declares required string fields `version` and `commit` |
| 4 | Unit and integration tests cover set and unset | covered at Unit, see Criterion coverage | Given the repository, When the version unit and integration tests run, Then the run passes |

## Manual verification plan
This feature has no UI. Every criterion is verified with HTTP requests and test runs from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: `.env` copied from `.env.example`; the stack started with `docker compose up -d --build`; the backend answers on `http://localhost:8010`.
1. Run `curl -s -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present.
2. Read the body of the same response → it is a JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit`, both strings.

### Criterion 2: `commit` comes from one declared source, default `"unknown"`, never a router literal
Prerequisites: as for criterion 1.
1. Stop the backend and start it with no `BUILD_COMMIT`: run `docker compose up -d --build --force-recreate backend` from a shell where `BUILD_COMMIT` is not exported and `.env` holds no `BUILD_COMMIT` line → the container starts.
2. Run `curl -s http://localhost:8010/api/version` → the body's `commit` is `"unknown"`.
3. Recreate the backend with a full sha: run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --force-recreate backend` → the container starts.
4. Run `curl -s http://localhost:8010/api/version` → the body's `commit` is `"0123456789ab"` (the first 12 characters), and `version` is unchanged from step 2.
5. Recreate it with a short value: `BUILD_COMMIT=abc123 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `"abc123"`.
6. Open `backend/app/routers/version.py` → the handler takes `commit` from `get_build_commit()` and contains no commit string literal; open `backend/app/core/config.py` → `BUILD_COMMIT` is read there and nowhere else.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the backend running as for criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response shows the `VersionResponse` schema with `version` and `commit`, both `string` and required.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: uv installed; no database is needed for these files.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Read the test names in `backend/tests/unit/test_version_service_unit.py` and `backend/tests/integration/test_version_integration.py` → each file has at least one test for `BUILD_COMMIT` set and one for it unset.
