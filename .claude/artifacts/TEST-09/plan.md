# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> A client can ask the API which build it is talking to.
>
> Acceptance criteria
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> Notes: Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete. Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable set at build time, default `"unknown"`), never a string typed into the router. Amended by the tracker comment: when `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: folded into criterion 2. The service truncates the configured value to its first 12 characters (`commit[:12]`); a value of 12 characters or fewer, including the `"unknown"` default, is returned unchanged. Assumption recorded: the comment names the variable `BUILD_COMMIT`, so that is the one declared source (the description only said "an environment variable"). Truncation applies after surrounding whitespace is stripped; a blank value counts as unset and yields `"unknown"`.
- Comment (dispatch note on the tracker thread): a later bot comment reports this was implemented in an earlier run's PR #94, but the sandbox has since been reset. → Not acted on as "already done": verified against current main (9e3cd03). `backend/app/schemas/version.py` carries only `version`, `backend/app/routers/version.py` returns only `version`, and `backend/app/core/config.py` reads no `BUILD_COMMIT`. The work is genuinely absent, so it is planned in full.
- Concurrency note (BUG-01 planned in parallel, may list `backend/app/main.py`): → Addressed by: `backend/app/main.py` already registers `version_router` on current main (line 56, from TEST-05), so this plan does NOT touch `main.py`. The feature's "Registers a router in main.py" note is already satisfied; the manifest stays on the version slice plus `core/config.py`.

## Plan Overview
Backend-only extension of the existing `GET /api/version` endpoint (TEST-05) so it also reports the build commit. The commit is read in exactly one place, `Settings.build_commit` in `backend/app/core/config.py`, from the `BUILD_COMMIT` environment variable with a documented default of `"unknown"` (matching how `database_url` and `cors_origins` are read per call, per the settings-module invariant in `coding_standards.md` Section 5; the set-path tests assert the resolution of a supplied value, not only the fallback literal). The version service gains `get_build_commit()`, which applies the 12-character truncation rule; the router builds `VersionResponse(version=..., commit=...)`; the schema gains a `commit: str` field. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container and `.env.example` documents it. No database, no frontend, no `main.py` change.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this item).

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`) — response gains `commit`. No new route, no router registration change.
- Configuration: `backend/app/core/config.py` adds `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (reads `os.environ.get("BUILD_COMMIT")`, strips it, returns the default when unset or blank) and a `build_commit: str = field(default_factory=_read_build_commit)` field on `Settings`, read per call like `cors_origins`. This is the single declared source; no other module reads `BUILD_COMMIT`.
- Service layer: `backend/app/services/version_service.py` adds `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`. Module docstring updated to name TEST-09. Existing `get_app_version()` unchanged.
- Router: `get_version()` returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. Docstring updated. The router holds no literal commit value.
- Schema: `VersionResponse` gains `commit: str` (docstring names both fields).
- Runtime wiring: `docker-compose.yml` backend `environment:` adds `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}` so the value supplied at build/deploy time reaches the container; `.env.example` gains a commented `BUILD_COMMIT=` entry explaining the default and the 12-character truncation.
- Repository layer: none (no data access).
- Migrations: none.
- Gate: every touched Python file passes `uv run ruff check` and the docstring rows (D101, D102, D103) in `.claude/project-standards.md`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no query parameters.
- Response: 200, `VersionResponse`:
  `{"version": "0.1.0", "commit": "9e3cd03293f4"}` when `BUILD_COMMIT=9e3cd03293f41987350d1d391729430cb501d4aa`;
  `{"version": "0.1.0", "commit": "unknown"}` when `BUILD_COMMIT` is unset or blank;
  `{"version": "0.1.0", "commit": "abc1234"}` when `BUILD_COMMIT=abc1234` (12 characters or fewer: unchanged).
  The change is additive: existing consumers reading `version` are unaffected.

## Technology Selection
- `BUILD_COMMIT` reading: chose `os.environ.get` in the existing `Settings` dataclass (standard library, the module's established pattern) over adding `pydantic-settings` or reading the commit from `git` at runtime, because one optional string needs no new dependency and a runtime `git` call is unavailable inside the container.
- 12-character truncation: chose a string slice (standard library) over any helper or dependency; no alternative is needed.
- No net-new dependency, component or module is introduced; every change extends an existing module.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the truncation edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `Settings.build_commit` field read from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH` and `get_build_commit()` applying the 12-character truncation
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit` from `get_build_commit()` alongside `version`
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}` to the backend service
- [B] .env.example: document `BUILD_COMMIT`, its `unknown` default and the truncation
- [B] backend/tests/unit/test_config_unit.py: set, unset and blank `BUILD_COMMIT` cases for `Settings.build_commit`
- [B] backend/tests/unit/test_version_service_unit.py: set, unset and truncation cases for `get_build_commit()`
- [B] backend/tests/integration/test_version_integration.py: update the two exact-body assertions to include `commit`; add set, unset, truncation and schema cases

No dependency is added or changed, so no lockfile is touched. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the one new optional environment variable is documented in `.env.example`, where this project documents its variables, and project structure, dependencies and test infrastructure are unchanged. No E2E spec is planned because no criterion needs the UI (see Criterion coverage). `backend/app/main.py` is intentionally absent: the version router is already registered there.

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (env set, unset, blank) in the config module; `get_build_commit()` (configured value returned, longer-than-12 truncated, unset yields `"unknown"`) in the service, with the environment controlled by `monkeypatch.setenv` and `monkeypatch.delenv`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing `test_config_unit.py`, `test_version_service_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` through a fresh `create_app()` TestClient per test (the session `client` fixture is created once, so a test that sets `BUILD_COMMIT` builds its own client). Covers set, unset and 40-character inputs, the response shape, and the OpenAPI schema. No database needed (`DATABASE_URL` may be absent, as the existing test proves).
  - Directory: backend/tests/integration/
- E2E tests: none for this item. Enabled per CLAUDE.md, but no criterion requires navigation or interaction through the UI; the endpoint has no frontend consumer in this item.
  - Directory: e2e/tests/
  - File: none planned (would be TEST-09_version_build_commit.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus the 40-character truncation edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router response shape, checked over a real HTTP cycle |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters), never a router literal | Integration | `test_get_version_reports_build_commit_when_set`, `test_get_version_truncates_full_sha_to_twelve_characters`, `test_settings_build_commit_reads_env_value`, `test_get_build_commit_truncates_to_twelve_characters` | verifying it needs no navigation or interaction: it is configuration resolution plus a service rule |
| 3 | The response body is a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_version_openapi_declares_version_response_schema` | verifying it needs no navigation or interaction: it is the router's declared response model, read from the OpenAPI document |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_unknown_commit_when_unset` | verifying it needs no navigation or interaction: it is a statement about the test suites themselves, met by unit and integration tests on both paths |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `unknown`, first 12 characters | covered at Integration, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version is requested, Then commit equals the sha's first 12 characters; Given BUILD_COMMIT is unset, Then commit is "unknown" |
| 3 | Response body is a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When /openapi.json is requested, Then the /api/version 200 response references VersionResponse with properties version and commit |
| 4 | Tests cover set and unset paths | covered at Unit, see Criterion coverage | Given the repository, When the version and config unit tests and the version integration tests run, Then the run passes |

## Manual verification plan
This item has no UI: every criterion is verified against the HTTP API or the test suites from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: Docker running; no `BUILD_COMMIT` exported in the shell.
1. Run `BUILD_COMMIT=9e3cd03293f41987350d1d391729430cb501d4aa docker compose up -d --build backend` → the `db` and `backend` containers report as started.
2. Run `curl -s -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the body is a JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters)
Prerequisites: the stack from Criterion 1 step 1 is running.
1. Run `curl -s http://localhost:8010/api/version` → `commit` is `"9e3cd03293f4"` (the first 12 characters of the 40-character value passed in).
2. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `"abc1234"` (12 characters or fewer: unchanged).
3. Run `docker compose up -d backend` with `BUILD_COMMIT` unset in the shell and absent from `.env`, then `curl -s http://localhost:8010/api/version` → `commit` is `"unknown"`.
4. Open `backend/app/routers/version.py` → it contains no commit literal; the value comes from `get_build_commit()`, and `grep -rn BUILD_COMMIT backend/app` lists only `backend/app/core/config.py`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack is running.
1. Open `http://localhost:8010/docs` in a browser → the `GET /api/version` operation shows a 200 response whose schema is `VersionResponse`.
2. Expand `VersionResponse` in the Schemas section → it lists `version` (string, required) and `commit` (string, required).
3. Open `backend/app/schemas/version.py` → `VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: the `db` container is running on host port 5442.
1. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Read the test names in those three files → each of `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_unset` is present.
3. Run `docker compose down` → the containers stop.
