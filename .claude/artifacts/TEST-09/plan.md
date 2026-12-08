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
- [ ] `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router. When `BUILD_COMMIT` is longer than 12 characters, `commit` is its first 12 (tracker comment, see Re-Plan Feedback).
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: folded into criterion 2. The truncation is business logic, so it lives in `backend/app/services/version_service.py` as the constant `BUILD_COMMIT_LENGTH = 12` and `get_build_commit()`; `config.py` keeps the raw value. A value of 12 characters or fewer is returned unchanged; the `"unknown"` default is never truncated (it is 7 characters). Covered by unit tests for 40-character, exactly-12-character and short values, and an integration test with a 40-character sha.
- Comment (tracker, history only): an earlier run implemented this in PR #94 with `BUILD_COMMIT_LENGTH = 12` in `version_service.py`, code since reset off main. → Not acted on as a requirement (it is history, not a criterion); the plan arrives at the same placement independently, from the layering rule, and nothing is restored from PR #94.
- Assumption (ambiguity, no comment covers it): a `BUILD_COMMIT` that is set but blank or whitespace-only is treated as unset and yields `"unknown"`, mirroring how `CORS_ORIGINS` treats a blank value in `config.py`; surrounding whitespace is stripped before truncation. Recorded rather than asked, per the ambiguity rule.
- Assumption (feature Notes vs the code): the Notes say this item "registers a router in `backend/app/main.py`". On main the version router already exists (`backend/app/routers/version.py`, TEST-05) and `create_app()` already includes it, so this item extends that slice and does NOT modify `main.py`. Adding a second `/api/version` router would duplicate a route; editing `main.py` for nothing would only widen the conflict surface with BUG-01. Recorded in `shared_risks.md`.

## Plan Overview
Extend the existing TEST-05 version slice (router, service, schema) with a `commit` field. The single declared source is the `BUILD_COMMIT` environment variable, read per call in `backend/app/core/config.py` (`Settings.build_commit`, default `"unknown"`), consistent with how that module already reads `DATABASE_URL` and `CORS_ORIGINS`. The service truncates it to 12 characters; the router only assembles `VersionResponse(version=..., commit=...)` from service calls. `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container (default `unknown`) so a build or deploy can actually set it, and `.env.example` documents it. Backend only: no frontend, no database, no new dependency, no `main.py` change.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): response gains `commit`. The router calls `get_app_version()` and `get_build_commit()` and builds `VersionResponse`; it holds no literal for the commit.
- Service layer: `backend/app/services/version_service.py` gains `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`, which reads `get_settings().build_commit` at call time (not import time, so tests and deploys see the current environment) and returns `value[:BUILD_COMMIT_LENGTH]`. Module docstring names TEST-09 alongside TEST-05.
- Configuration: `backend/app/core/config.py` gains `UNKNOWN_BUILD_COMMIT = "unknown"`, `_read_build_commit()` (strip; blank or unset returns `UNKNOWN_BUILD_COMMIT`) and the field `build_commit: str = field(default_factory=_read_build_commit)`. This keeps the module's invariant: every deployment-dependent value reads the environment with a documented default (`coding_standards.md` Section 5). Run `bash ~/.mayker/mayker-dev/hooks/lib/config-consistency.sh settings backend/app/core/config.py` after the change.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str`; docstring names both fields.
- Wiring: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`; `.env.example` gains a commented `# BUILD_COMMIT=` entry under a new `--- Build ---` heading explaining CI passes the full sha and the API reports its first 12 characters.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: none (no body, no query parameters)
- Response: 200, `VersionResponse`

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

- Errors: `POST /api/version` stays 405 (unchanged).

## Technology Selection
- `BUILD_COMMIT` reading: chose the standard library `os.environ` inside the existing `Settings` dataclass over adding `pydantic-settings` or reading git metadata at runtime, because the module already reads its other values this way and the container has no `.git` directory to read.
- Commit truncation: chose a standard-library string slice over any helper or dependency; no alternative needed.
- `commit` field: added to the existing Pydantic `VersionResponse` (an installed dependency) rather than a new schema; no new component, module or dependency is introduced by this feature.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the truncation edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [B] backend/app/core/config.py: `UNKNOWN_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit` read from `BUILD_COMMIT` per call
- [B] backend/app/services/version_service.py: `BUILD_COMMIT_LENGTH = 12` and `get_build_commit()`; module docstring names TEST-09
- [B] backend/app/schemas/version.py: `VersionResponse.commit: str`
- [B] backend/app/routers/version.py: build the response with `commit=get_build_commit()`; docstring names TEST-09
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` set, unset, truncated and exact-length paths
- [B] backend/tests/unit/test_config_unit.py: unit tests for `Settings.build_commit` set, unset and blank
- [B] backend/tests/integration/test_version_integration.py: update existing body assertions to include `commit`; add set, unset and OpenAPI-schema tests
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-unknown}` to the backend service
- [B] .env.example: document the optional `BUILD_COMMIT` variable
- [Docs] README.md: one sentence under Running the project on setting `BUILD_COMMIT` (the tree comment already names it); run configuration gains an environment variable, which is build-feature Section 15's condition

No dependency changes, so no lockfile is regenerated. `docs/DEVELOPMENT.md` needs no edit: it defers environment keys to the README and `.env.example`. `backend/app/main.py` is not modified: the version router is already registered there.

## Testing Strategy
- Unit tests: `get_build_commit()` in the service (set, unset, 40-character truncation, exactly-12 unchanged) with `get_settings` monkeypatched or `BUILD_COMMIT` set via `monkeypatch.setenv`; `Settings.build_commit` in config (set, unset, blank).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_version_service_unit.py`, `test_config_unit.py`)
- Integration tests: full HTTP cycle through `TestClient` for set and unset `BUILD_COMMIT` (env changed with `monkeypatch`, read per request), the existing 200 and 405 tests updated to the new body, and the app's OpenAPI document asserting the route's 200 response references `VersionResponse` with `version` and `commit` string properties. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the feature has no frontend (`testing_standards.md` Section 6).
  - Directory: e2e/tests/ (no file for this item)
  - File: none
- UAT scenarios: one scenario per criterion plus the truncation edge case, as an API-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router response shape, checked through the real HTTP cycle |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`, first 12 characters when longer), never a router literal | Unit | `test_get_build_commit_truncates_full_sha_to_twelve_characters`, `test_get_build_commit_keeps_value_of_exactly_twelve_characters`, `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_version_returns_truncated_commit_from_build_commit_env` | verifying it needs no navigation or interaction: it is configuration resolution and a service rule; the integration id proves the router reflects the environment rather than a literal |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_declares_version_response_with_version_and_commit` | verifying it needs no navigation or interaction: it is the route's declared response model, read from the app's OpenAPI document |
| 4 | Unit and integration tests cover set and unset commit paths | Unit | `test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: the criterion is about the unit and integration tiers themselves; the last two ids are integration tests |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default unknown, first 12 | covered at Unit, see Criterion coverage | Given the backend started with BUILD_COMMIT set to a 40-character sha, When a client sends GET /api/version, Then commit equals the sha's first 12 characters; and Given BUILD_COMMIT unset, Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the running backend, When a client reads /openapi.json, Then GET /api/version's 200 response references VersionResponse with version and commit |
| 4 | Tests cover set and unset paths | covered at Unit, see Criterion coverage | Given the repository, When the version unit and integration test files run, Then the run passes with no failed or errored test |

## Manual verification plan
This feature has no UI; every criterion is verified against the HTTP API and the test suite, from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings
Prerequisites: Docker running; `.env` copied from `.env.example`; port 8010 free.
1. Run `docker compose up -d --build backend` → the `backend` (and `db`) containers report started.
2. Run `curl -s -i http://localhost:8010/api/version` → the status line is `HTTP/1.1 200 OK`, the body is `{"version":"0.1.0","commit":"unknown"}` (both values strings; `unknown` because `BUILD_COMMIT` is not set yet).

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer
Prerequisites: the stack from Criterion 1 is up.
1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → body is `{"version":"0.1.0","commit":"0123456789ab"}` (the first 12 of the 40-character sha).
3. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `abc1234` (shorter than 12, unchanged).
4. Run `BUILD_COMMIT= docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `unknown`.
5. Open `backend/app/routers/version.py` → no commit string literal appears; the value comes from `get_build_commit()`.

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the backend is up.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response schema is `VersionResponse` with `version` (string) and `commit` (string).
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: uv installed; a database is not required for these files.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q -k build_commit` → the selected tests include the set and unset cases (`test_get_build_commit_returns_configured_value_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset`), the summary reports no failed or errored test, and the command exits 0.
