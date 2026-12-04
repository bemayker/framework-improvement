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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters, `commit` is its first 12 (tracker clarification, below).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
The thread holds 72 comments (three pages: 25, 25, 22). 70 start with `mayker-dev:` (bot PR-opened notes from earlier runs) and are ignored per the dispatch. The two remaining, newest first:
- Comment (tracker): "mayker-dev (answering the review clarification on BUILD_COMMIT length): implemented in PR #94. get_build_commit() in backend/app/services/version_service.py returns the first 12 characters (BUILD_COMMIT_LENGTH = 12) when BUILD_COMMIT is longer; shorter values, including the default "unknown", are returned unchanged. Tests cover 40 → 12, exactly 12, shorter, unset and blank. Assumption recorded: no hex validation or lower-casing is applied. Run deliver-20261005T151552Z." → Addressed by: adopted as the implementation shape (it is an earlier run's bot note, not a stakeholder instruction, but it matches the human clarification and adds nothing beyond it): `get_build_commit()` with `BUILD_COMMIT_LENGTH = 12`, shorter values unchanged, and the same five set/unset cases in the unit tests. Assumption kept: no hex validation and no lower-casing, since no criterion asks for either.
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: folded into criterion 2 above (a comment overrides the description where they disagree). The 12-character rule lives in the service layer (`get_build_commit()`), never in the router; a 40-character sha is the unit and integration tests' set-path input. Assumption: surrounding whitespace is stripped before the length rule, and a blank or whitespace-only `BUILD_COMMIT` counts as unset and gives `"unknown"` (same rule `CORS_ORIGINS` already follows in `backend/app/core/config.py`).
- Assumption (no comment): the description's note that this item "registers a router in `backend/app/main.py`" is stale. TEST-05 already registers `version_router` in `create_app()` (read on the plan base, 9c18fc97), so this plan extends the existing `/api/version` slice and does not edit `backend/app/main.py`. That also keeps this item disjoint from BUG-01, which re-registers a server_time router there.
- Assumption (no comment): "an environment variable set at build time" is satisfied by the backend reading `BUILD_COMMIT` from its process environment, which the build or deploy step sets. `docker-compose.yml` passes it through from the host or `.env`; no Dockerfile `ARG` and no CI workflow change are added (no criterion asks for CI to set it, so built backends report `"unknown"` until a build step does).

## Plan Overview
Extend the existing TEST-05 `GET /api/version` slice with a `commit` field. The value has exactly one declared source: `Settings.build_commit` in `backend/app/core/config.py`, read per call from `BUILD_COMMIT` (stripped; blank or unset gives the documented default `"unknown"`), in the same per-call `default_factory` shape the module already uses for `DATABASE_URL` and `CORS_ORIGINS`. The service layer (`version_service.get_build_commit()`) applies the 12-character rule; the router only composes the response; `VersionResponse` gains a `commit: str` field. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container and `.env.example` documents it. Backend only, no database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05), response gains `commit`. Router stays a one-liner: `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No registration change in `backend/app/main.py`.
- Service layer: `backend/app/services/version_service.py` adds `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`, which returns `get_settings().build_commit[:BUILD_COMMIT_LENGTH]` (values of 12 characters or fewer, including `"unknown"`, unchanged). One-line docstring per the project's docstring gate.
- Configuration: `backend/app/core/config.py` adds `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (strip `os.environ.get("BUILD_COMMIT")`; empty after stripping returns the default), and a `build_commit: str = field(default_factory=_read_build_commit)` field on `Settings`. Read per call, so tests that set or delete the variable after import see it (the module docstring's existing rationale). This is the single declared source: no literal commit string appears in the router or service.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str` (both fields required).
- Run configuration: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}`. The empty fallback is deliberate: the default `"unknown"` lives once, in `config.py`, and a blank value resolves to it (the "one value, one source" rule in `coding_standards.md`). `.env.example` gains a commented `BUILD_COMMIT=` entry explaining it is set by the build and optional locally.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters
- Response: 200, `application/json`, schema `VersionResponse`:
  - `BUILD_COMMIT` unset or blank: `{"version": "0.1.0", "commit": "unknown"}`
  - `BUILD_COMMIT=9c18fc97c2f2a3e17f4c8fa5b289410ae748cd0d`: `{"version": "0.1.0", "commit": "9c18fc97c2f2"}`
  - `BUILD_COMMIT=abc1234`: `{"version": "0.1.0", "commit": "abc1234"}`
  - `version` is the installed `task-notes-backend` distribution version (unchanged from TEST-05; `0.1.0` above is illustrative).
- Errors: `POST /api/version` stays 405 (unchanged).

## Technology Selection
- `BUILD_COMMIT` reading: chose the standard library `os.environ` inside the existing `Settings` dataclass `default_factory` over adding `pydantic-settings` (not installed), because the module already reads `DATABASE_URL` and `CORS_ORIGINS` this way and a new dependency is not warranted for one variable.
- 12-character rule: chose a plain string slice over any helper or library, because a slice covers it completely.
- `commit` field: chose the already-installed `pydantic` `BaseModel` (existing `VersionResponse`) over a new schema module; no alternative needed.
- No other net-new component, module or dependency is introduced; the new test file uses the installed `pytest`.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit tests for `VersionResponse` (both fields required strings) — criterion 3
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the blank-value edge case
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit` read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: `BUILD_COMMIT_LENGTH = 12` and `get_build_commit()`
- [B] backend/app/schemas/version.py: `VersionResponse.commit: str`
- [B] backend/app/routers/version.py: compose `commit=get_build_commit()` into the response
- [B] backend/tests/unit/test_version_service_unit.py: `get_build_commit()` set, unset, blank, 40-to-12 and exactly-12 cases
- [B] backend/tests/unit/test_config_unit.py: `Settings.build_commit` default and stripped-value cases
- [B] backend/tests/integration/test_version_integration.py: existing exact-body assertions gain `commit`; new set and unset commit tests
- [B] docker-compose.yml: backend `environment:` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}` through
- [B] .env.example: documents the optional `BUILD_COMMIT` key
No lockfile changes: no dependency is added or removed.
No README.md or docs/DEVELOPMENT.md edit is needed: README.md line 70 already describes `.env.example` as carrying an optional `BUILD_COMMIT`, which this item makes true, and docs/DEVELOPMENT.md defers environment keys to `.env.example`.
`backend/app/main.py` is not modified: TEST-05 already registers the version router.

## Testing Strategy
- Unit tests: `get_build_commit()` (service rule: truncation, short values, default passthrough), `Settings.build_commit` (env read, strip, blank-as-unset, default), `VersionResponse` (required fields). All via `monkeypatch` on the environment or `version_service.get_settings`; no database.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/version` full HTTP cycle through `TestClient(create_app())` with `BUILD_COMMIT` set to a 40-character sha (expects the first 12) and unset (expects `"unknown"`); existing TEST-05 tests updated to assert the full two-field body. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. Every criterion is an API, configuration or test-coverage behaviour with no navigation or interaction through the UI (`testing_standards.md` Section 6, fourth question asked per criterion), and Section 5 forbids an E2E test that calls the API directly. No spec file.
  - Directory: e2e/tests/ (none added)
  - File: none
- UAT scenarios: one scenario per criterion plus the blank-`BUILD_COMMIT` edge case, phrased against the API response.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `{"version", "commit"}` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_returns_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from one declared source (`BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer) | Unit | `test_get_build_commit_truncates_a_full_sha_to_first_12_characters`, `test_get_build_commit_keeps_exactly_12_characters_unchanged`, `test_get_build_commit_returns_short_value_unchanged`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_strips_and_treats_blank_as_unset`, `test_get_version_returns_first_12_characters_of_build_commit` | verifying it needs no navigation or interaction: it is a configuration and service rule, exercised end to end through HTTP at integration level |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_requires_version_and_commit_strings` | verifying it needs no navigation or interaction: it is a schema definition |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_first_12_characters_of_build_commit`, `test_get_version_returns_unknown_commit_when_build_commit_unset`, `test_get_build_commit_returns_unknown_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a property of the test suite, met by the unit and integration tests named here |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then it answers 200 with string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version is requested, Then commit is its first 12 characters; Given BUILD_COMMIT is unset, Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document at /openapi.json, When the /api/version response is inspected, Then it references the VersionResponse schema with required version and commit |
| 4 | Tests cover set and unset paths | covered at Integration, see Criterion coverage | Given the backend test suite, When the version unit and integration tests run, Then they pass |

## Manual verification plan
This item has no UI: every criterion is checked through the HTTP API, the OpenAPI document and the test runner. Run from the repository root.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: Docker running; no `BUILD_COMMIT` line in `.env` (or `.env` copied fresh from `.env.example`).
1. Run `docker compose up -d --build backend` → the `backend` container is running (`docker compose ps` shows it up).
2. Run `curl -i http://localhost:8010/api/version` → status line `HTTP/1.1 200 OK`, header `content-type: application/json`, body `{"version":"0.1.0","commit":"unknown"}` (the version is whatever `backend/pyproject.toml` `[project].version` says; both values are quoted strings).

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer
Prerequisites: the stack from Criterion 1 is running.
1. Run `BUILD_COMMIT=9c18fc97c2f2a3e17f4c8fa5b289410ae748cd0d docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → body has `"commit":"9c18fc97c2f2"` (exactly the first 12 characters).
3. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `"commit":"abc1234"` (shorter values unchanged).
4. Run `BUILD_COMMIT="   " docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `"commit":"unknown"` (blank counts as unset).
5. Run `grep -n "commit" backend/app/routers/version.py` → the only match is the call to `get_build_commit()`; no quoted commit literal appears in the router.

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack from Criterion 1 is running.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response shows schema `VersionResponse` with fields `version` (string) and `commit` (string), both required.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: uv installed; no database is needed for these files.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. In the run's verbose output (`-v` added to the same command), the tests `test_get_build_commit_returns_unknown_when_build_commit_unset`, `test_get_build_commit_truncates_a_full_sha_to_first_12_characters`, `test_get_version_returns_unknown_commit_when_build_commit_unset` and `test_get_version_returns_first_12_characters_of_build_commit` each show PASSED.
