# Implementation Plan, TEST-09: Version endpoint reports the build commit

## Feature
> Version endpoint reports the build commit (ClickUp task 123k99cwybk, branch feature/TEST-09-version-build-commit).
>
> Acceptance criteria:
> 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
> 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router.
> 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
> 4. Unit and integration tests cover the set and unset commit paths.
>
> Notes: Backend only. Registers a router in backend/app/main.py, which TEST-06, TEST-07 and FEAT-1 also touched; all three are complete. Depends on: TEST-01.

## Acceptance Criteria
- [ ] 1. `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`.
- [ ] 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router. Amended by the tracker comment below: a value longer than 12 characters is returned as its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the environment variable is named `BUILD_COMMIT` (the comment names it, the description did not), and `version_service.get_build_commit()` returns `settings.build_commit[:12]`, so a 40-character sha is reported as its first 12 characters and a value of 12 characters or fewer is returned unchanged. The comment is newer than the description and amends criterion 2; unit and integration tests cover a 40-character value, a short value and the unset path (criterion 4). Assumption recorded: truncation applies after whitespace stripping, and the `"unknown"` default (7 characters) is never truncated in practice.
- Comment (tracker): same comment, on "what CI passes in" → not acted on in CI workflows: the CI workflow files are generated and owned by `/sync-project`, and no criterion asks this item to change them. This plan makes the value settable at build time (Dockerfile `ARG`, compose build arg); a CI step that passes the sha uses that path. Recorded so the omission is visible, not dropped.
- Dispatch note (feature text, "Registers a router in backend/app/main.py") → not acted on because the code says otherwise: `backend/app/main.py` already does `app.include_router(version_router)` since TEST-05, and this item extends that same router rather than adding a new one. **`backend/app/main.py` is NOT in this plan's File Manifest**, so BUG-01 does not need to be held behind TEST-09 on a main.py edit. `backend/tests/unit/test_main_unit.py` (which asserts `/api/version` is registered) is likewise untouched.

## Plan Overview
Extend the existing TEST-05 version slice so `GET /api/version` also reports the build commit. The commit is read once, in `backend/app/core/config.py` `Settings`, from the `BUILD_COMMIT` environment variable (per call, like `database_url` and `cors_origins`), defaulting to `"unknown"` when unset or blank. The service layer applies the 12-character rule, the router passes the result into the schema, and the schema gains a `commit: str` field. The Dockerfile declares `ARG BUILD_COMMIT` and promotes it to `ENV`, and docker-compose passes it as a build arg, so the value is set at image build time. Backend only, no database, no new dependency, no new router.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE; this item renders no UI)

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): the handler returns `VersionResponse(version=get_app_version(), commit=get_build_commit())`. No string literal for the commit appears in the router.
- Settings (the one declared source): `backend/app/core/config.py` gains `DEFAULT_BUILD_COMMIT = "unknown"`, a helper `_read_build_commit()` returning `os.environ.get("BUILD_COMMIT", "").strip() or DEFAULT_BUILD_COMMIT`, and a `Settings.build_commit: str` field with `default_factory=_read_build_commit`. Read per call, same shape as `cors_origins`, so the settings module stays consistent (`coding_standards.md` Section 5's invariant: every environment-varying value in the module reads the environment, with a documented default). Update the module docstring with one sentence naming `BUILD_COMMIT`.
- Service layer: `backend/app/services/version_service.py` gains `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`, with a docstring naming the 12-character rule and why (CI passes a full 40-character sha). Module docstring mentions TEST-09.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str` (field order `version`, `commit`).
- Build-time wiring: `backend/Dockerfile` adds `ARG BUILD_COMMIT` (no default, so `"unknown"` lives only in config.py) and `ENV BUILD_COMMIT=${BUILD_COMMIT}` before the `CMD`. `docker-compose.yml` backend `build:` gains `args: BUILD_COMMIT: ${BUILD_COMMIT:-}`; an empty value reaches config.py as blank and resolves to `"unknown"`. `.env.example` gains a commented, optional `# BUILD_COMMIT=` entry with one comment line (README.md already describes `.env.example` as carrying it).
- Repository layer: none (no data access).
- Migrations: none.
- Docstrings: the project's commit gate runs `ruff --select D101,D102,D103`, so every new public function and test function carries a one-line docstring.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/version
- Request: no body, no parameters
- Response: 200, `application/json`, schema `VersionResponse`

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank: `{"version": "0.1.0", "commit": "unknown"}`. `version` is unchanged from TEST-05 (installed package metadata, `"unknown"` fallback).

## Technology Selection
- Build commit source: chose a `Settings` field read from `os.environ` (stdlib) over pydantic-settings or a generated `_build_info.py` file, because the existing settings module already reads every environment value with `os.environ` and adding a dependency or a generated file buys nothing for one string.
- 12-character truncation: chose a stdlib string slice over any helper or library; a slice covers the need completely.
- Build-time injection: chose the native Docker `ARG` plus `ENV` and the compose `build.args` key over a build script or entrypoint wrapper, because both tools already provide build-time variables.
- No net-new module, component or dependency: every change extends an existing file of the TEST-05 slice.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios for the four criteria plus one edge case (40-character sha truncated), UAT Generation ENABLED
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit` read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH = 12` and `get_build_commit()`
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: pass `commit=get_build_commit()` into the response
- [B] backend/Dockerfile: `ARG BUILD_COMMIT` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`
- [B] docker-compose.yml: backend `build.args` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}`
- [B] .env.example: commented optional `BUILD_COMMIT` entry
- [B] backend/tests/unit/test_config_unit.py: build_commit set, unset and blank tests
- [B] backend/tests/unit/test_version_service_unit.py: truncation, short value and unset tests for `get_build_commit()`
- [B] backend/tests/integration/test_version_integration.py: update the two existing exact-body assertions to include `commit` (with `BUILD_COMMIT` deleted via monkeypatch so the body is deterministic), add set, unset and OpenAPI-schema tests
- [Docs] docs/DEVELOPMENT.md: one paragraph on the `BUILD_COMMIT` build-time variable (run configuration change, build-feature Section 15's condition)

No dependency is added or changed, so no lockfile is regenerated. README.md already describes `.env.example` as carrying an optional BUILD_COMMIT, so it needs no edit. `backend/app/main.py` is deliberately absent: the version router is already registered there.

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (set, unset, blank) and `get_build_commit()` (40-character value truncated to 12, short value unchanged, unset gives `"unknown"`), environment controlled with `monkeypatch.setenv` and `monkeypatch.delenv`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (extend test_config_unit.py and test_version_service_unit.py)
- Integration tests: full HTTP cycle through `TestClient` for `GET /api/version` with `BUILD_COMMIT` set to a 40-character sha and unset, plus the OpenAPI response schema check. Settings are read per call, so `monkeypatch` on the environment reaches the session `client` fixture without rebuilding the app. No database is needed.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion involves UI navigation or interaction (backend only, `testing_standards.md` Section 6, fourth question asked per criterion).
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus the truncation edge case, verified with HTTP calls, not a browser.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from one declared source (`BUILD_COMMIT`, default `"unknown"`), first 12 characters when longer | Unit | `test_settings_build_commit_reads_build_commit_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_truncates_full_sha_to_12_characters` | verifying it needs no navigation or interaction: it is a settings resolution and a service rule |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_version_openapi_response_uses_version_response_schema` | verifying it needs no navigation or interaction: it is the router's declared response model |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit and Integration | `test_get_build_commit_truncates_full_sha_to_12_characters`, `test_get_build_commit_returns_short_value_unchanged`, `test_get_build_commit_returns_unknown_when_build_commit_unset`, `test_get_version_reports_commit_from_build_commit_env`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: the criterion is itself about the unit and integration tiers |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running When I GET /api/version Then the status is 200 and the body has string fields version and commit |
| 2 | commit from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha When I GET /api/version Then commit is its first 12 characters; Given BUILD_COMMIT is unset Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running When I open /openapi.json Then the /api/version 200 response references VersionResponse with version and commit |
| 4 | tests cover set and unset paths | covered at Unit and Integration, see Criterion coverage | Given the repository When I run the named version test files Then the run passes |

## Manual verification plan
This item has no UI. Every check below is an HTTP call or a test run from a terminal at the repository root, which is the observable check for a backend-only endpoint.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings
Prerequisites: backend dependencies installed (`uv sync --directory backend`), port 8010 free.
1. Start the backend without a commit: `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the log shows `Uvicorn running on http://127.0.0.1:8010` (a DATABASE_URL warning is expected and harmless).
2. In a second terminal run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/version` → prints `200`.
3. Run `curl -s http://localhost:8010/api/version` → the body is a JSON object with exactly two keys, `version` (the `[project].version` from backend/pyproject.toml) and `commit`, both strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters when longer
Prerequisites: the backend from Criterion 1 stopped (Ctrl+C).
1. Start it with `BUILD_COMMIT` unset (as in Criterion 1 step 1) and run `curl -s http://localhost:8010/api/version` → `commit` is `"unknown"`.
2. Stop it, then start it with a 40-character sha: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010`, and run the same curl → `commit` is `"0123456789ab"` (the first 12 characters).
3. Stop it, start it with `BUILD_COMMIT=abc1234`, run the same curl → `commit` is `"abc1234"` (12 characters or fewer is returned unchanged).
4. Build-time path: run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `"0123456789ab"`. Run `docker compose down` afterwards.
5. Open backend/app/routers/version.py → it contains no commit string literal; the value comes from `get_build_commit()`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the backend running as in Criterion 1 step 1.
1. Open backend/app/schemas/version.py → `VersionResponse(BaseModel)` declares `version: str` and `commit: str`.
2. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response schema is `VersionResponse` with the fields `version` and `commit`, both string.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: backend dependencies installed.
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0.
3. Open backend/tests/unit/test_version_service_unit.py and backend/tests/integration/test_version_integration.py → each has a test for `BUILD_COMMIT` set and one for it unset.
