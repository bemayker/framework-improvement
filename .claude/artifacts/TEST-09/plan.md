# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> A small backend feature staged 2026-10-02 for sitting 2 of the 0.3.250 release run (Arm E, wave 1). Independent of TEST-08, so the first wave has two items that can run in parallel.
>
> ## What
>
> A client can ask the API which build it is talking to.
>
> ## Acceptance criteria
>
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> ## Notes
>
> Backend only. Registers a router in `backend/app/main.py`, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete.
>
> Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router. Amended by the tracker clarification below: a value longer than 12 characters is returned as its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker, human, 1200230000073292): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the service truncates to `BUILD_COMMIT_LENGTH = 12`; a value of 12 characters or fewer, including the default `unknown`, is returned unchanged. Unit tests cover 40 to 12, exactly 12, and shorter; the integration set-path test passes a 40-character sha and asserts the first 12. This comment overrides the description where they differ (the description says nothing about length).
- Comment (tracker, bot, 1200230000074679 and the later PR-opened posts): mayker-dev posts recording earlier runs' assumptions: whitespace is stripped first, a blank value counts as unset and gives `unknown`, no hex validation and no lower-casing. → Addressed by: adopted as this plan's own assumptions (recorded, not a requirement from a human). Stripping before truncation keeps a padded sha from yielding a commit with a leading space; blank-as-unset keeps compose's empty build arg (below) resolving to the code default. No hex validation or case change: the criteria ask for a string, and validating would be gold plating.
- Comment (tracker, bot, every remaining post, 33 in total across the thread, newest 1200230000132361, oldest 1200230000070816): "mayker-dev: PR opened for TEST-09 ..." notices. → Not acted on because they are automated status posts from earlier runs and carry no requirement. The thread was paged to exhaustion (three pages, the last returning 8 comments); exactly one human comment exists, the clarification above.
- Assumption (ambiguity, no comment): "set at build time" is read as the Docker image build. The backend Dockerfile takes a `BUILD_COMMIT` build argument and exports it as an environment variable, and docker-compose passes it through from the shell or `.env`, empty when unset. The default `unknown` lives only in the settings code, never in compose or the Dockerfile, so the value has one source (`coding_standards.md` (unopened section)).
- Assumption (scope): the existing `main.py` registration is unchanged. The description's note that this item "registers a router in backend/app/main.py" predates TEST-05: `version_router` is already included in `create_app()` on current main (c57b258a), so this plan adds a field to the existing endpoint and does not touch `backend/app/main.py`.

## Plan Overview
Extend the existing `GET /api/version` endpoint (TEST-05) with a `commit` field. The value is read once, from the `BUILD_COMMIT` environment variable, through the settings module (`backend/app/core/config.py`), normalized in the version service (strip, blank or unset becomes `unknown`, longer than 12 characters is cut to the first 12), and returned through the existing `VersionResponse` Pydantic schema, which gains a `commit: str` field. The Docker image accepts `BUILD_COMMIT` as a build argument so CI can bake the sha in at build time. Backend only; no frontend change, no database change, no new dependency, and `backend/app/main.py` is not modified.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): the handler builds `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No literal commit string in the router.
- Settings: `backend/app/core/config.py` gains `build_commit: str | None`, a `default_factory` reading `os.environ.get("BUILD_COMMIT")` per call, consistent with `database_url` and `cors_origins` in the same module (Section 5's invariant: every environment-varying value in one settings module is read the same way).
- Service layer: `backend/app/services/version_service.py` gains `BUILD_COMMIT_LENGTH = 12`, `UNKNOWN_COMMIT = "unknown"` and `get_build_commit() -> str`: reads `get_settings().build_commit`, strips whitespace, returns `UNKNOWN_COMMIT` when the result is empty or the variable is unset, otherwise returns the first `BUILD_COMMIT_LENGTH` characters. One-line docstring per the project's documentation convention.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str`.
- Build wiring: `backend/Dockerfile` declares `ARG BUILD_COMMIT=` and `ENV BUILD_COMMIT=${BUILD_COMMIT}` before the final `CMD`; `docker-compose.yml` backend `build.args` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}`; `.env.example` documents an optional commented `BUILD_COMMIT=` line (README's tree comment already promises it).
- Repository layer: none.
- Migrations: none.
- `backend/app/main.py`: NOT modified (the version router is already registered).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no query parameters
- Response: 200, `application/json`, schema `VersionResponse`

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

- Errors: `POST /api/version` stays 405 (unchanged).

## Technology Selection
- Reading `BUILD_COMMIT`: chose the standard library `os.environ.get` inside the existing dataclass `Settings` over adding `pydantic-settings` or `python-dotenv`, because the module already reads every other variable this way and the stdlib covers it.
- Truncation and blank handling: chose `str.strip()` and slicing over a validation library or regex, because a few lines of stdlib cover the need.
- Build-time injection: chose Docker's native `ARG` and `ENV` plus a compose `build.args` entry over a generated version file or a build script, because the platform feature covers it.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [D] backend/tests/unit/test_version_schema_unit.py: unit test that `VersionResponse` requires both `version` and `commit` as strings (criterion 3)
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/schemas/version.py: `VersionResponse` gains `commit: str`
- [B] backend/app/core/config.py: `Settings.build_commit` read from `BUILD_COMMIT` per call
- [B] backend/app/services/version_service.py: `get_build_commit()`, `BUILD_COMMIT_LENGTH`, `UNKNOWN_COMMIT`
- [B] backend/app/routers/version.py: handler passes `commit=get_build_commit()`
- [B] backend/Dockerfile: `ARG BUILD_COMMIT=` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`
- [B] docker-compose.yml: backend `build.args` entry `BUILD_COMMIT: ${BUILD_COMMIT:-}`
- [B] .env.example: optional commented `BUILD_COMMIT=` line with a one-line explanation
- [B] backend/tests/unit/test_version_service_unit.py: unit tests for `get_build_commit()` set, unset, blank, whitespace, 40-to-12, exactly 12, shorter
- [B] backend/tests/unit/test_config_unit.py: unit test that `Settings.build_commit` reads `BUILD_COMMIT` per call
- [B] backend/tests/integration/test_version_integration.py: set and unset commit paths over HTTP; the two existing exact-body assertions updated to include `commit`
- [Docs] docs/DEVELOPMENT.md: one line under run configuration naming the optional `BUILD_COMMIT` variable and build argument (run configuration changes)

`backend/app/main.py` is NOT in this manifest: the version router is already registered there, so TEST-09 and BUG-01 do not collide on it. No dependency changes, so no lockfile entry. README.md needs no edit: its `.env.example` tree comment already names the optional BUILD_COMMIT. No E2E spec file: no criterion's covering tier is E2E (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_build_commit()` (set, unset, blank, surrounding whitespace, 40-character sha cut to 12, exactly 12 unchanged, shorter unchanged); `Settings.build_commit` reads the environment per call; `VersionResponse` declares and requires `commit`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/version` over the real HTTP cycle with `BUILD_COMMIT` set to a 40-character sha (expects the first 12) and unset (expects `unknown`); existing TEST-05 tests updated to the new body shape; 405 on POST unchanged.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E is enabled, but no criterion requires navigation or interaction through a UI (the endpoint has no UI surface; the footer that shows the commit is TEST-10's).
  - Directory: e2e/tests/
  - File: none
- UAT scenarios: one per criterion plus the truncation edge case, verified with a browser address bar or curl against the running backend.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with version and commit strings | Integration | `test_get_version_returns_200_with_version_and_commit`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from `BUILD_COMMIT` (default `unknown`, first 12 characters when longer), never a router literal | Unit | `test_get_build_commit_returns_unknown_when_env_unset`, `test_get_build_commit_returns_unknown_when_env_blank`, `test_get_build_commit_strips_surrounding_whitespace`, `test_get_build_commit_truncates_full_sha_to_twelve_characters`, `test_get_build_commit_returns_twelve_character_value_unchanged`, `test_get_build_commit_returns_shorter_value_unchanged`, `test_settings_build_commit_reads_env_per_call` | verifying it needs no navigation or interaction: it is a settings and service rule |
| 3 | The response body is a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_requires_version_and_commit` | verifying it needs no navigation or interaction: it is a schema declaration |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is the HTTP cycle with the variable set and unset (the unit side is row 2) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with version and commit | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | commit from BUILD_COMMIT, default unknown, cut to 12 | covered at Unit, see Criterion coverage | Given the backend was built with BUILD_COMMIT set to a 40-character sha, When GET /api/version is requested, Then commit equals the sha's first 12 characters; Given no BUILD_COMMIT, Then commit is unknown |
| 3 | Pydantic schema | covered at Unit, see Criterion coverage | Given the API docs at /docs, When the version endpoint's response schema is opened, Then VersionResponse lists version and commit as required strings |
| 4 | set and unset paths tested | covered at Integration, see Criterion coverage | Given the backend test suite, When the version unit and integration tests run, Then the run passes |

## Manual verification plan
This item has no UI of its own: every check reads the JSON the backend returns, in a browser address bar or with curl.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: from the repository root, `.env` copied from `.env.example`, stack started with `docker compose up --build -d backend`.
1. Open `http://localhost:8010/api/version` in a browser → the page shows a JSON object with exactly two keys, `version` (the value of `[project].version` in `backend/pyproject.toml`, e.g. `0.1.0`) and `commit`.
2. Run `curl -i http://localhost:8010/api/version` → the first line reads `HTTP/1.1 200 OK` and the body matches step 1.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer
Prerequisites: as for criterion 1.
1. With no `BUILD_COMMIT` in `.env` or the shell, run `docker compose up --build -d backend`, then open `http://localhost:8010/api/version` → `commit` is `unknown`.
2. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d backend`, then reload the URL → `commit` is `0123456789ab` (the first 12 characters).
3. Run `BUILD_COMMIT=abc1234 docker compose up --build -d backend`, then reload → `commit` is `abc1234` (shorter values are unchanged).
4. Open `backend/app/routers/version.py` → the handler calls `get_build_commit()` and contains no commit string literal.

### Criterion 3: the response body is a Pydantic schema in `backend/app/schemas/`
Prerequisites: backend running as for criterion 1.
1. Open `http://localhost:8010/docs`, expand `GET /api/version`, open its 200 response schema → it is `VersionResponse` with `version` and `commit`, both required strings.
2. Open `backend/app/schemas/version.py` → `VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a Postgres reachable through `DATABASE_URL` for the integration tier (the backing-services recipe in `CLAUDE.md`).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Confirm the run lists `test_get_version_returns_commit_from_build_commit_env` and `test_get_version_returns_unknown_commit_when_build_commit_unset` (add `-v`) → both are reported as passed.
