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
- [ ] `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] Unit and integration tests cover the set and unset commit paths.
- [ ] (From the tracker clarification below) When `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: added as acceptance criterion 5; `get_build_commit()` in `backend/app/services/version_service.py` returns the first 12 characters (constant `BUILD_COMMIT_LENGTH = 12`) of a longer value, and values of 12 characters or fewer, including the default `"unknown"`, are returned unchanged. Covered by unit tests for 40 → 12, exactly 12 and shorter, and by an integration test passing a 40-character sha. This comment also fixes the env var's name, `BUILD_COMMIT`, which the description left open.
- Assumption (comment ambiguity, recorded rather than blocking): the comment says nothing about whitespace or an empty value. A `BUILD_COMMIT` that is unset, empty or whitespace-only counts as unset and yields `"unknown"`; a set value is stripped of surrounding whitespace before truncation. No hex validation or lower-casing is applied, because neither the description nor the comment asks for it.
- Assumption: "set at build time" is met by a `BUILD_COMMIT` build argument in `backend/Dockerfile` copied into the image's environment, fed by `docker-compose.yml`'s `build.args` from the host's `BUILD_COMMIT`. The default `"unknown"` lives in one place only (`backend/app/core/config.py`); the Dockerfile and compose pass an empty value when nothing is given, which the settings treat as unset.
- Not acted on: the description's note that this item "registers a router in `backend/app/main.py`". The version router already exists and is already registered there (TEST-05, `app.include_router(version_router)`), so `main.py` is not modified. This also removes the `main.py` overlap with BUG-01 that `feature_map.md` flags.
- Tracker comments read: 82 in total across four pages (newest 50 by the deliver session, the older 32 by this planner, none with threaded replies). All but one are framework `mayker-dev:` notices (PR-opened notices and one framework answer describing a previous implementation); those are non-actionable and not carried here.

## Plan Overview
Extend the existing `GET /api/version` endpoint (TEST-05) with a `commit` field. The value is read once per request from the `BUILD_COMMIT` environment variable through `get_settings()` (the module that already owns every environment read), normalised (blank as unset, default `"unknown"`) in settings and shortened to 12 characters in the version service. The Pydantic `VersionResponse` schema gains `commit: str`. The backend image receives the value at build time through a Dockerfile build argument wired from docker-compose. Backend only; no database, frontend or external API work.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): the handler now returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No string literal for the commit appears in the router.
- Service layer: `backend/app/services/version_service.py` gains `BUILD_COMMIT_LENGTH = 12` and `get_build_commit() -> str`, which reads `get_settings().build_commit` and returns `value[:BUILD_COMMIT_LENGTH]`. One-line docstring per the project's documentation convention.
- Settings: `backend/app/core/config.py` gains `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (`(os.environ.get("BUILD_COMMIT") or "").strip() or DEFAULT_BUILD_COMMIT`) and a `build_commit: str = field(default_factory=_read_build_commit)` field on `Settings`, read per call exactly like `cors_origins`, so the module keeps `coding_standards.md` Section 5's invariant (every environment-dependent value read the same way, with a documented default).
- Schema: `backend/app/schemas/version.py`'s `VersionResponse` gains `commit: str`.
- Build-time wiring: `backend/Dockerfile` adds `ARG BUILD_COMMIT=` and `ENV BUILD_COMMIT=${BUILD_COMMIT}` (before `CMD`); `docker-compose.yml`'s `backend.build` gains `args: BUILD_COMMIT: ${BUILD_COMMIT:-}`. `.env.example` documents `BUILD_COMMIT` (commented, empty means `"unknown"`).
- Repository layer: none.
- Migrations: none.
- `backend/app/main.py`: unchanged (router already registered).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "3f2a9c1d4e5b"}
```

With `BUILD_COMMIT` unset, empty or whitespace-only:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`version` keeps TEST-05's behaviour (installed package metadata, `"unknown"` when not installed). `commit` is at most 12 characters.

## Technology Selection
- `BUILD_COMMIT` read: chose `os.environ` through the existing `Settings` dataclass (standard library, same pattern as `cors_origins`) over adding `pydantic-settings` or `python-dotenv`, because the stdlib read plus the existing per-call `default_factory` already covers it.
- 12-character truncation: chose a plain string slice (standard library) over any helper or dependency; no alternative is needed.
- Build-time injection: chose the native Docker `ARG` plus `ENV` and Compose `build.args` (platform features already in use) over a generated version file or a build script.
- Response schema: chose the existing Pydantic `VersionResponse` (an installed dependency, the project's schema convention) extended by one field, over a new schema class.
- No net-new component, module or dependency is introduced: every change extends an existing file.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `build_commit` settings field
- [B] backend/app/services/version_service.py: `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- [B] backend/app/schemas/version.py: `commit: str` on `VersionResponse`
- [B] backend/app/routers/version.py: return `commit=get_build_commit()`
- [B] backend/Dockerfile: `ARG BUILD_COMMIT=` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`
- [B] docker-compose.yml: `backend.build.args.BUILD_COMMIT: ${BUILD_COMMIT:-}`
- [B] .env.example: document `BUILD_COMMIT`
- [B] backend/tests/unit/test_config_unit.py: set, unset and blank `BUILD_COMMIT` cases
- [B] backend/tests/unit/test_version_service_unit.py: `get_build_commit()` cases (40 → 12, exactly 12, shorter, unset default)
- [B] backend/tests/integration/test_version_integration.py: existing exact-dict assertions gain `commit`; new set, unset and OpenAPI schema tests
- [Docs] docs/DEVELOPMENT.md: one short paragraph on `BUILD_COMMIT` (run configuration changes: a new build argument and environment variable)

No dependency is added or changed, so no lockfile is regenerated. `README.md` needs no edit: project structure and the run commands are unchanged.

## Testing Strategy
- Unit tests: settings normalisation of `BUILD_COMMIT` (set, unset, empty, whitespace-only, surrounding whitespace stripped) and `get_build_commit()` truncation (40 characters → first 12, exactly 12 unchanged, shorter unchanged, default `"unknown"` unchanged), with the settings read monkeypatched.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP cycle on `GET /api/version` through `create_app()` and `TestClient`, with `BUILD_COMMIT` set (a 40-character sha, expecting its first 12) and unset (expecting `"unknown"`); the OpenAPI document's `VersionResponse` declares `version` and `commit`; existing TEST-05 assertions updated to the two-field body.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion requires navigation or interaction through a UI; the feature is a backend response shape.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus the blank-value edge case, verified against the HTTP response.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}` | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from one declared source (env var set at build time, default `"unknown"`) | Unit | `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset` | verifying it needs no navigation or interaction: it is a settings resolution rule |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_version_response_declares_version_and_commit` | verifying it needs no navigation or interaction: it is the router's declared response model |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_commit_from_build_commit_env`, `test_get_version_returns_unknown_commit_when_build_commit_unset`, `test_get_build_commit_returns_unknown_when_unset` | verifying it needs no navigation or interaction: it is the HTTP and service behaviour for both paths |
| 5 | `BUILD_COMMIT` longer than 12 characters returns only its first 12 | Unit | `test_get_build_commit_returns_first_12_characters_of_a_full_sha`, `test_get_build_commit_returns_exactly_12_characters_unchanged`, `test_get_build_commit_returns_shorter_value_unchanged` | verifying it needs no navigation or interaction: it is a service-layer rule |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | commit from one declared source, default unknown | covered at Unit, see Criterion coverage | Given the backend was built without BUILD_COMMIT, When a client requests GET /api/version, Then commit is "unknown" |
| 3 | Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client opens /docs, Then the VersionResponse schema lists version and commit |
| 4 | set and unset paths tested | covered at Integration, see Criterion coverage | Given BUILD_COMMIT is set, When the version tests run, Then the run passes |
| 5 | first 12 characters | covered at Unit, see Criterion coverage | Given the backend was built with a 40-character BUILD_COMMIT, When a client requests GET /api/version, Then commit equals its first 12 characters |

## Manual verification plan
This feature has no UI; every check is an HTTP response read in a browser tab or with curl, from the repository root.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: Docker running; no other service on ports 8010, 5183 or 5442.
1. Run `docker compose up -d --build backend` → the backend container starts and reports running in `docker compose ps`.
2. Open `http://localhost:8010/api/version` in a browser → the page shows a JSON object with exactly two keys, `version` (for example `"0.1.0"`) and `commit`.
3. Run `curl -i http://localhost:8010/api/version` → the first line reads `HTTP/1.1 200 OK` and the body is the same two-key object.

### Criterion 2: `commit` comes from one declared source, default `"unknown"`
Prerequisites: as Criterion 1, with `BUILD_COMMIT` not exported in your shell.
1. Run `docker compose build backend` then `docker compose up -d backend` → the container restarts.
2. Open `http://localhost:8010/api/version` → `commit` reads `"unknown"`.
3. Run `BUILD_COMMIT=abc123 docker compose build backend` then `docker compose up -d backend` → the container restarts.
4. Reload `http://localhost:8010/api/version` → `commit` reads `"abc123"`.
5. Open `backend/app/routers/version.py` → no commit string literal appears; the handler calls `get_build_commit()`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: backend running as in Criterion 1.
1. Open `http://localhost:8010/docs` → the Swagger page lists `GET /api/version`.
2. Expand the `Schemas` section at the bottom and open `VersionResponse` → it lists `version` (string, required) and `commit` (string, required).
3. Open `backend/app/schemas/version.py` → `VersionResponse` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: the Postgres container started per `CLAUDE.md` Backing Services, and its connection string in `DATABASE_URL`.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Run `DATABASE_URL={connection string} uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.

### Criterion 5: `BUILD_COMMIT` longer than 12 characters returns only its first 12
Prerequisites: as Criterion 1.
1. Run `BUILD_COMMIT=3f2a9c1d4e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c docker compose build backend` then `docker compose up -d backend` → the container restarts.
2. Open `http://localhost:8010/api/version` → `commit` reads `"3f2a9c1d4e5b"` (12 characters).
3. Run `BUILD_COMMIT="   " docker compose build backend` then `docker compose up -d backend`, and reload the page → `commit` reads `"unknown"` (blank counts as unset).
