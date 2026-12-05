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
> **Notes:** Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete. Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router. Per the tracker clarification below, a value longer than 12 characters is returned as its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: `get_build_commit()` in `backend/app/services/version_service.py` returns the first 12 characters (constant `BUILD_COMMIT_LENGTH = 12`) of a longer value; a value of 12 characters or fewer, including the `"unknown"` default, is returned unchanged. Folded into criterion 2 above, with unit tests for 40 to 12, exactly 12 and shorter, and an integration test for the 40-character case. This is the only human comment on the thread (read in full, 80 comments over 4 pages; every other comment begins `mayker-dev:` and was ignored as instructed).
- Assumption (not from a human comment; the framework notes on the thread describe it as part of earlier implementations and the dispatch restates it): surrounding whitespace is stripped from `BUILD_COMMIT` before the length rule, and a value that is empty or whitespace-only counts as unset and yields `"unknown"`. Rationale: a compose build arg defaulting to an empty string (`${BUILD_COMMIT:-}`) produces `BUILD_COMMIT=""` in the image, which must read as unset rather than as an empty commit.
- Assumption: no hex validation and no lower-casing are applied; the value is reported as given (after strip and truncation). Nothing in the criteria or the comment asks for validation.
- Assumption: `backend/app/main.py` is NOT modified. The item's notes say it "registers a router in main.py", but the version router already exists on main (`backend/app/routers/version.py`, from TEST-05) and `create_app()` already includes it. The work is extending that endpoint, not registering a second one; a second `/api/version` router would be a duplicate route. This also removes the main.py overlap the feature map flags against BUG-01, TEST-13 and the others.
- Context: main was reset (#1241, plan base 4c9353034c00befc2248253cd0a797b6b10e7dbb). Read on that base: `GET /api/version` returns `{"version": ...}` only, no `commit` field, and no file in `backend/` reads `BUILD_COMMIT`. `.env.example` does not carry `BUILD_COMMIT`, although `README.md` line 70 already says it does (optional); this plan adds it, which makes the README line true.

## Plan Overview
Extend the existing TEST-05 version endpoint (router, service, schema already on main) with a `commit` field. The value is read from one declared source, the `BUILD_COMMIT` environment variable, through the existing settings module (`backend/app/core/config.py`, which already reads `DATABASE_URL` and `CORS_ORIGINS` per call). The version service normalizes it (strip, blank to `"unknown"`, cut to 12 characters). To make it a build-time value, the backend `Dockerfile` declares `ARG BUILD_COMMIT` and promotes it to `ENV BUILD_COMMIT`, and `docker-compose.yml` passes `BUILD_COMMIT` as a build arg (empty by default, so an unset build reports `"unknown"`). Backend only; no frontend, no database, no new dependency, no new route.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): the response gains `commit`. The router keeps no literal: it returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`.
- Settings (`backend/app/core/config.py`): add `build_commit: str | None` to `Settings`, read per call from `BUILD_COMMIT` with `field(default_factory=lambda: os.environ.get("BUILD_COMMIT"))`, the same pattern as `database_url`, documented in the module docstring and beside the field (unset means the commit is unknown). This keeps every environment-dependent value in the one settings module, configured the same way (`coding_standards.md`, configuration and deployment-dependent values).
- Service layer (`backend/app/services/version_service.py`): add `UNKNOWN_COMMIT = "unknown"`, `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`: read `get_settings().build_commit`, strip it; `None` or empty after strip returns `UNKNOWN_COMMIT`; otherwise return `value[:BUILD_COMMIT_LENGTH]`. One-line docstring per the project's documentation convention; module docstring updated to name TEST-09.
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str`. Module docstring names TEST-09.
- Build wiring: `backend/Dockerfile` adds `ARG BUILD_COMMIT=""` and `ENV BUILD_COMMIT=${BUILD_COMMIT}` placed after the dependency `uv sync` layers (so a new commit does not invalidate the dependency cache). `docker-compose.yml` adds `args: BUILD_COMMIT: ${BUILD_COMMIT:-}` under `backend.build`. `.env.example` adds a commented `BUILD_COMMIT=` entry explaining it is optional, set at build time (e.g. to the full git sha), and that unset reports `"unknown"`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters.
- Response: 200, `application/json`, shape `{"version": string, "commit": string}`.
  - `BUILD_COMMIT` unset or blank: `{"version": "0.1.0", "commit": "unknown"}` (version is whatever `backend/pyproject.toml` declares).
  - `BUILD_COMMIT=4c9353034c00befc2248253cd0a797b6b10e7dbb`: `{"version": "0.1.0", "commit": "4c9353034c00"}`.
  - `BUILD_COMMIT=abc1234`: `{"version": "0.1.0", "commit": "abc1234"}`.
- Errors: none reachable beyond FastAPI's own 405 for other methods; the endpoint never answers 500 for a missing commit.

## Technology Selection
- Reading `BUILD_COMMIT`: chose the standard library `os.environ.get` inside the existing `Settings` dataclass over adding `pydantic-settings` or `python-dotenv`, because the settings module already reads every other environment value this way and one more field needs no dependency.
- Normalizing the value (strip, blank check, 12-character cut): chose plain `str.strip()` and slicing over any helper library; no alternative is warranted for three string operations.
- Build-time injection: chose the native Docker `ARG` to `ENV` mechanism plus a Compose `build.args` entry over generating a version file at build time, because it delivers the value through the same environment-variable source the criterion names, with no new file or script.
- No net-new component, module or dependency otherwise: every Python file touched already exists.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios for the four criteria plus an edge case (blank `BUILD_COMMIT`).
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from this plan's Manual verification plan.
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/core/config.py: add `build_commit` read per call from `BUILD_COMMIT`, documented default `None` (reported as `"unknown"`).
- [B] backend/app/services/version_service.py: add `UNKNOWN_COMMIT`, `BUILD_COMMIT_LENGTH` and `get_build_commit()` (strip, blank to unknown, first 12 characters).
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`.
- [B] backend/app/routers/version.py: return `commit=get_build_commit()` alongside `version`.
- [B] backend/Dockerfile: `ARG BUILD_COMMIT=""` and `ENV BUILD_COMMIT=${BUILD_COMMIT}` after the dependency layers.
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-}` as a backend build arg.
- [B] .env.example: document the optional `BUILD_COMMIT` entry.
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` set, unset, blank, whitespace, 40-to-12, exactly 12, shorter.
- [B] backend/tests/unit/test_config_unit.py: unit tests that `Settings.build_commit` reads `BUILD_COMMIT` per call and is `None` when unset.
- [B] backend/tests/integration/test_version_integration.py: update the two existing exact-body assertions to include `commit`; add set and unset commit request tests and the OpenAPI schema test.

No dependency changes, so no lockfile entry (`backend/uv.lock`, `package-lock.json` untouched). No E2E spec: no criterion needs browser interaction (see Criterion coverage), so no [D] entry. `README.md` and `docs/DEVELOPMENT.md` need no edit: README line 70 already lists the optional `BUILD_COMMIT` in `.env.example` (this change makes that line true), and `docs/DEVELOPMENT.md` defers environment variables to the README and `.env.example`; project structure, dependencies and test infrastructure are unchanged.

## Testing Strategy
- Unit tests: `get_build_commit()` in the version service (settings mocked through `monkeypatch.setenv` and `monkeypatch.delenv` on `BUILD_COMMIT`, since `get_settings()` reads per call): unset, blank, whitespace-only, whitespace-padded, 40 characters cut to 12, exactly 12 unchanged, shorter unchanged. `Settings.build_commit` resolution from the environment.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_version_service_unit.py`, `test_config_unit.py`)
- Integration tests: real HTTP request/response through `TestClient(create_app())` for `GET /api/version` with `BUILD_COMMIT` unset and set (40-character sha), the exact body shape, and the OpenAPI component for `VersionResponse` (both fields, both strings, both required). No database needed (the endpoint has none; existing `test_get_version_answers_when_database_url_is_unset` stays).
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E is ENABLED in CLAUDE.md, but no criterion involves navigation or UI interaction (backend only, no screen renders the commit in this item), and an E2E test calling the API directly is the anti-pattern `testing_standards.md` names. Covered at integration and unit level instead.
  - Directory: e2e/tests/ (no file for TEST-09)
  - File: none
- UAT scenarios: one scenario per criterion plus the blank-value edge case, in API terms (request `GET /api/version`, read the JSON).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}` | Integration | `test_get_version_returns_200_with_version_and_commit_fields`, `test_get_version_answers_when_database_url_is_unset` | Verifying it needs no navigation or interaction: it is a router response shape over a real HTTP cycle |
| 2 | `commit` comes from one declared source (`BUILD_COMMIT`, set at build time, default `"unknown"`), never a router literal; longer than 12 characters gives the first 12 | Unit | `test_get_build_commit_returns_unknown_when_unset`, `test_get_build_commit_returns_unknown_when_blank`, `test_get_build_commit_strips_surrounding_whitespace`, `test_get_build_commit_truncates_to_first_12_characters`, `test_get_build_commit_returns_exactly_12_characters_unchanged`, `test_get_build_commit_returns_shorter_value_unchanged`, `test_settings_build_commit_reads_environment_per_call`, `test_settings_build_commit_is_none_when_unset`, `test_get_version_reports_first_12_characters_of_build_commit` | Verifying it needs no navigation or interaction: it is a settings resolution and normalization rule, plus the router echoing an environment-driven value (the integration test sets two different values to prove no literal) |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_version_response_declares_version_and_commit` | Verifying it needs no navigation or interaction: it is the generated OpenAPI schema for the route's `response_model` |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_reports_unknown_commit_when_build_commit_unset`, `test_get_version_reports_first_12_characters_of_build_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_build_commit_truncates_to_first_12_characters` | Verifying it needs no navigation or interaction: it is a statement about the test suite, met by the named unit and integration tests passing |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests `GET /api/version`, Then the response is 200 and the JSON has string fields `version` and `commit` |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given the backend was built with `BUILD_COMMIT` set to a 40-character sha, When a client requests `GET /api/version`, Then `commit` equals the sha's first 12 characters; Given it was built without `BUILD_COMMIT`, Then `commit` is `"unknown"` |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens `/openapi.json`, Then `VersionResponse` declares required string properties `version` and `commit` |
| 4 | Tests cover set and unset paths | covered at Integration, see Criterion coverage | Given the repository, When the version unit and integration tests run, Then the run passes |

## Manual verification plan
### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: the stack is built and running from the repository root with `docker compose up -d --build` (no `BUILD_COMMIT` exported); the backend answers on `http://localhost:8010`.
1. In a terminal run `curl -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present.
2. Read the body printed under the headers → it is exactly two keys, for example `{"version":"0.1.0","commit":"unknown"}`; `version` matches `[project].version` in `backend/pyproject.toml`, and both values are quoted strings.
3. Open `http://localhost:8010/api/version` in a browser tab → the same JSON is shown.

### Criterion 2: `commit` comes from `BUILD_COMMIT` (set at build time, default `"unknown"`), first 12 characters when longer
Prerequisites: Docker running; repository root as the working directory.
1. Run `docker compose build backend` with no `BUILD_COMMIT` exported, then `docker compose up -d backend`, then `curl http://localhost:8010/api/version` → `commit` is `"unknown"`.
2. Run `BUILD_COMMIT=4c9353034c00befc2248253cd0a797b6b10e7dbb docker compose build backend`, then `docker compose up -d backend`, then `curl http://localhost:8010/api/version` → `commit` is `"4c9353034c00"` (the first 12 characters), not the full 40.
3. Run `BUILD_COMMIT=abc1234 docker compose build backend`, `docker compose up -d backend`, `curl http://localhost:8010/api/version` → `commit` is `"abc1234"` (shorter values are unchanged).
4. Run `BUILD_COMMIT="   " docker compose build backend`, `docker compose up -d backend`, `curl http://localhost:8010/api/version` → `commit` is `"unknown"` (a blank value counts as unset).
5. Open `backend/app/routers/version.py` → the router contains no commit string literal; the value comes from `get_build_commit()` in `backend/app/services/version_service.py`, which reads `BUILD_COMMIT` through `backend/app/core/config.py`.
6. Rebuild once more without `BUILD_COMMIT` (`docker compose build backend` then `docker compose up -d backend`) so the stack is left reporting `"unknown"`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: backend running on `http://localhost:8010`.
1. Open `http://localhost:8010/docs` in a browser → the Swagger UI lists `GET /api/version`.
2. Expand `GET /api/version` and look at the 200 response → its schema is `VersionResponse` with properties `version` (string) and `commit` (string), both marked required.
3. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: `uv` installed; the integration tier needs `DATABASE_URL` pointing at a running PostgreSQL only for the notes tests, not for the version tests.
1. From the repository root run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` → the run passes: the summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0.
3. Open `backend/tests/unit/test_version_service_unit.py` and `backend/tests/integration/test_version_integration.py` → tests named for the unset path (`..._returns_unknown_when_unset`, `..._reports_unknown_commit_when_build_commit_unset`) and the set path (`..._truncates_to_first_12_characters`, `..._reports_first_12_characters_of_build_commit`) are present.
