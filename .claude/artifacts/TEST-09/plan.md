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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router. Per the tracker clarification: a value longer than 12 characters is returned as its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the comment overrides the description's silence on length. `get_build_commit()` in `backend/app/services/version_service.py` returns `value[:12]`; a value of 12 characters or fewer is returned unchanged, and the sentinel `unknown` (7 characters) is unaffected. Covered by `test_get_build_commit_truncates_full_sha_to_first_twelve_characters` (unit, 40-character sha in, first 12 out) and `test_get_version_returns_truncated_commit_when_build_commit_set` (integration, same input over HTTP). Folded into criterion 2 above.
- Assumption (no comment, recorded instead of a question): the declared source is the env var `BUILD_COMMIT`, read in `backend/app/core/config.py` like every other deployment-dependent value there. "Set at build time" is made real by `backend/Dockerfile` (`ARG BUILD_COMMIT` then `ENV BUILD_COMMIT=${BUILD_COMMIT}`) and a compose build arg; the `unknown` default lives only in `config.py`, so the Dockerfile and compose pass an empty value through and an empty or whitespace-only value is treated as unset (one value, one source).
- Assumption: surrounding whitespace on `BUILD_COMMIT` is stripped before truncation, matching the existing `CORS_ORIGINS` parsing in the same module.
- Merged since the last plan: n/a (first plan; no `[merged-since]` lines in the dispatch, plan base d9d3d1d3 equals origin/main).

## Plan Overview
Backend only. The version endpoint (TEST-05) already exists and is already registered in `backend/app/main.py` (`app.include_router(version_router)`, line 56), so this feature extends it rather than adding a router: a `build_commit` setting read from `BUILD_COMMIT`, a service function that shapes it (first 12 characters), a `commit` field on `VersionResponse`, and the router passing it through. `backend/app/main.py` is NOT touched. Build-time wiring: a Dockerfile build arg promoted to an env var, a compose build arg, and an `.env.example` line.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`), response gains `commit`. No new endpoint, no router registration change.
- Config (`backend/app/core/config.py`): add `DEFAULT_BUILD_COMMIT = "unknown"` and `_read_build_commit()` returning `os.environ.get("BUILD_COMMIT")` stripped, or `DEFAULT_BUILD_COMMIT` when unset, empty or whitespace-only. Add field `build_commit: str = field(default_factory=_read_build_commit)` to `Settings`, read per call like `database_url` and `cors_origins`. Module docstring gains one sentence naming TEST-09.
- Service layer (`backend/app/services/version_service.py`): add `COMMIT_LENGTH = 12` and `get_build_commit() -> str` returning `get_settings().build_commit[:COMMIT_LENGTH]`. One-line docstring. The router never holds a literal.
- Schema (`backend/app/schemas/version.py`): `VersionResponse` gains `commit: str`.
- Router (`backend/app/routers/version.py`): `return VersionResponse(version=get_app_version(), commit=get_build_commit())`; docstring updated to "version and build commit".
- Build wiring: `backend/Dockerfile` adds `ARG BUILD_COMMIT` and `ENV BUILD_COMMIT=${BUILD_COMMIT}` before `CMD`; `docker-compose.yml` backend `build:` gains `args: BUILD_COMMIT: ${BUILD_COMMIT:-}`; `.env.example` gains a commented `# BUILD_COMMIT=` line with a one-line comment (README line 70 already claims `.env.example` documents an optional `BUILD_COMMIT`, and today it does not).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version
- Request: none
- Response: 200, `{"version": "<pyproject [project].version>", "commit": "<first 12 chars of BUILD_COMMIT, or \"unknown\">"}`. Example with `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567`: `{"version": "0.1.0", "commit": "0123456789ab"}`. With `BUILD_COMMIT` unset: `{"version": "0.1.0", "commit": "unknown"}`.

## Technology Selection
- Commit source: chose the standard library `os.environ` read inside the existing `Settings` dataclass over pydantic-settings or a new config module, because the module already reads every deployment-dependent value this way and no new dependency is warranted.
- Truncation to 12 characters: chose a plain string slice over any git or hashing helper, because the value is already a sha string and slicing is the whole need.
- Build-time injection: chose Docker's native `ARG` plus `ENV` over a generated version file or a build script, because it is the platform feature built for this.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the over-12-characters edge case
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit`
- [B] backend/app/services/version_service.py: `COMMIT_LENGTH`, `get_build_commit()`
- [B] backend/app/schemas/version.py: `commit: str` on `VersionResponse`
- [B] backend/app/routers/version.py: pass `commit=get_build_commit()`
- [B] backend/Dockerfile: `ARG BUILD_COMMIT` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`
- [B] docker-compose.yml: backend build arg `BUILD_COMMIT: ${BUILD_COMMIT:-}`
- [B] .env.example: commented optional `BUILD_COMMIT` line
- [B] backend/tests/unit/test_config_unit.py: build_commit set, unset and blank tests
- [B] backend/tests/unit/test_version_service_unit.py: get_build_commit truncation, short-value and unset tests
- [B] backend/tests/integration/test_version_integration.py: update the two exact-body assertions to include `commit`, add set and unset commit tests and the schema test
- [Docs] docs/DEVELOPMENT.md: document `BUILD_COMMIT` (build arg and env var, default `unknown`, truncated to 12) as run configuration

backend/app/main.py is NOT modified: the version router is already registered there by TEST-05, so this plan has no main.py overlap with BUG-01 or any other router-registering item. README.md needs no edit: its line 70 already describes `.env.example` as carrying an optional BUILD_COMMIT, which this plan makes true. No dependency changes, so no lockfile entry. No E2E spec: no criterion involves UI navigation or interaction.

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (set, unset, blank) and `get_build_commit()` shaping (40-char sha truncated to 12, short value unchanged, unset gives `unknown`), with `get_settings` monkeypatched in the service tests.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (extend test_config_unit.py and test_version_service_unit.py)
- Integration tests: full HTTP cycle on `GET /api/version` via `create_app()` and `TestClient`, with `BUILD_COMMIT` set and unset through `monkeypatch`; the body validated against `VersionResponse`. The two existing exact-body tests are updated to `monkeypatch.delenv("BUILD_COMMIT", raising=False)` and expect `"commit": "unknown"`, so a CI environment that exports `BUILD_COMMIT` cannot flip them. Needs no database.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. Enabled per CLAUDE.md, but no criterion involves UI navigation or interaction (backend only; the frontend does not read `commit`).
  - Directory: e2e/tests/
  - File: none for this feature
- UAT scenarios: one per criterion plus the over-12-characters edge case, API-level (curl against the running backend).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with version and commit | Integration | `test_get_version_returns_200_with_version_and_commit`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router request/response cycle |
| 2 | `commit` comes from one declared source (BUILD_COMMIT, default unknown, first 12 characters) | Unit | `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_truncates_full_sha_to_first_twelve_characters`, `test_get_build_commit_returns_short_value_unchanged` | verifying it needs no navigation or interaction: it is settings resolution and a service rule |
| 3 | Response body defined by a Pydantic schema in backend/app/schemas/ | Integration | `test_get_version_body_validates_against_version_response_schema` | verifying it needs no navigation or interaction: it is the response shape of a router |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit + Integration | `test_get_build_commit_truncates_full_sha_to_first_twelve_characters`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_when_build_commit_set`, `test_get_version_returns_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: the criterion is about the unit and integration tiers themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | GET /api/version returns 200 with version and commit | covered at Integration, see Criterion coverage | Given the backend is running, When a client GETs /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | commit comes from BUILD_COMMIT, default unknown, first 12 characters | covered at Unit, see Criterion coverage | Given the backend was built with BUILD_COMMIT set to a 40-character sha, When a client GETs /api/version, Then commit is its first 12 characters; Given it was built without BUILD_COMMIT, Then commit is unknown |
| 3 | Response body defined by a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /docs, Then GET /api/version shows the VersionResponse schema with version and commit |
| 4 | Unit and integration tests cover set and unset | covered at Unit + Integration, see Criterion coverage | Given the repository, When the version and config test files run, Then the run passes |

## Manual verification plan
No criterion is verifiable through the app's UI (the frontend does not display the commit); each block below uses the backend's HTTP API and its OpenAPI page instead.

### Criterion 1: GET /api/version returns 200 with version and commit
Prerequisites: Docker running; repository root as working directory; no `BUILD_COMMIT` in `.env`.
1. Run `docker compose up -d --build backend` → the backend container reports running.
2. Run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/version` → prints `200`.
3. Run `curl -s http://localhost:8010/api/version` → a JSON object with exactly two keys, `version` (the `[project].version` value in `backend/pyproject.toml`) and `commit`, both strings.

### Criterion 2: commit comes from BUILD_COMMIT, default unknown, first 12 characters
Prerequisites: as Criterion 1.
1. Run `docker compose up -d --build backend` with no `BUILD_COMMIT` set, then `curl -s http://localhost:8010/api/version` → `commit` is `"unknown"`.
2. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `"0123456789ab"` (the first 12 characters, not the full 40).
3. Run `BUILD_COMMIT=abc1234 docker compose up -d --build backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `"abc1234"` (unchanged, shorter than 12).
4. Open `backend/app/routers/version.py` → it contains no commit literal; it calls `get_build_commit()`.

### Criterion 3: Response body defined by a Pydantic schema
Prerequisites: backend running as in Criterion 1.
1. Open `http://localhost:8010/docs` in a browser → the Swagger page loads.
2. Expand `GET /api/version` and its 200 response → the schema is `VersionResponse` with string properties `version` and `commit`.
3. Open `backend/app/schemas/version.py` → `VersionResponse` declares `version: str` and `commit: str`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: `uv` installed; no database needed for these files.
1. Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Run the same command with `-v` → the output lists `test_get_build_commit_truncates_full_sha_to_first_twelve_characters`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_returns_truncated_commit_when_build_commit_set` and `test_get_version_returns_unknown_commit_when_build_commit_unset`, each PASSED.
