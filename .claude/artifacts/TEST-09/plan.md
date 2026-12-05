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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters only its first 12 are returned (tracker comment, below).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the comment amends criterion 2 and is folded into it above. It also names the variable, so the declared source is `BUILD_COMMIT` (the description only said "an environment variable"). `get_build_commit()` in the version service returns `commit[:12]`; a value of 12 characters or fewer is returned unchanged. Covered by `test_get_build_commit_truncates_full_sha_to_twelve_characters` (unit) and `test_get_version_truncates_full_sha_commit_to_twelve_characters` (integration).
- Assumption (no comment covers it): a `BUILD_COMMIT` that is empty or only whitespace is treated as unset and yields `"unknown"`, and surrounding whitespace is stripped before truncation. This mirrors how `CORS_ORIGINS` already treats a blank value in `backend/app/core/config.py`, and it lets `docker-compose.yml` pass `${BUILD_COMMIT:-}` without restating the default.
- Assumption: the truncation lives in the service layer (it is a presentation rule of this endpoint), while `Settings.build_commit` holds the raw stripped value, so the settings module stays a plain reader of the environment.
- Scheduling note (map shared_risk_notes, BUG-01): TEST-09 does NOT touch `backend/app/main.py`. The version router is already registered there by TEST-05 (`app.include_router(version_router)`), and this feature only extends that existing router's response. No overlap with BUG-01's `server_time` registration. The tracker note's "Registers a router in main.py" is outdated against the current tree and is not acted on for that reason.

## Plan Overview
Backend-only extension of the existing TEST-05 `GET /api/version` endpoint: add a `commit` field to the `VersionResponse` schema, read from a new `Settings.build_commit` field (environment variable `BUILD_COMMIT`, default `"unknown"`), shaped to at most 12 characters by a new `get_build_commit()` service function, and returned by the existing router. The backend compose service passes `BUILD_COMMIT` through so CI or a build can set it; `.env.example` and `docs/DEVELOPMENT.md` document it. No database, no frontend, no new dependency, no change to `backend/app/main.py`.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this feature).

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): response gains `commit`. Router builds `VersionResponse(version=get_app_version(), commit=get_build_commit())`; no literal commit string in the router.
- Configuration: `backend/app/core/config.py` gains `DEFAULT_BUILD_COMMIT = "unknown"`, a `_read_build_commit()` helper (reads `BUILD_COMMIT`, strips, returns the default when unset or blank) and a `build_commit: str = field(default_factory=_read_build_commit)` field on `Settings`, read per call like `database_url` and `cors_origins` (the configuration invariant in `coding_standards.md`, "Configuration & Deployment-Dependent Values": within one settings module, environment-read values with a documented default).
- Service layer: `backend/app/services/version_service.py` gains `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`. `get_settings()` is called per invocation so a changed environment is visible without rebuilding the app.
- Schema: `backend/app/schemas/version.py` `VersionResponse` gains `commit: str` with docstring updated.
- Repository layer: none (no data access).
- Migrations: none.
- Wiring: `docker-compose.yml` backend service gains `BUILD_COMMIT: ${BUILD_COMMIT:-}` so a value exported by CI or the shell reaches the container; blank falls back to the code default, so the default lives in one place.
- `backend/app/main.py`: not modified (version router already registered by TEST-05).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters
- Response: 200, `application/json`, body defined by `app.schemas.version.VersionResponse`:

```json
{"version": "0.1.0", "commit": "3f9c2ab71d04"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

`commit` is at most 12 characters: a 40-character sha `3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8` is returned as `3f9c2ab71d04`. `POST /api/version` stays 405.

## Technology Selection
- Reading `BUILD_COMMIT`: chose `os.environ.get` inside the existing `Settings` dataclass (standard library, same pattern as `CORS_ORIGINS`) over adding `pydantic-settings`, because the existing settings module already covers environment reads in a few lines.
- Truncation to 12 characters: chose a string slice (standard library) over any helper or dependency; no alternative is needed.
- Response field: chose to extend the existing `VersionResponse` Pydantic model (installed dependency) over a new schema; no other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit tests asserting `VersionResponse` declares `version` and `commit` as required strings (criterion 3)
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit` (read per call from `BUILD_COMMIT`, blank means unset)
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH = 12` and `get_build_commit()`; update module docstring to name TEST-09
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit=get_build_commit()` alongside `version`
- [B] backend/tests/unit/test_config_unit.py: tests for `build_commit` set, unset and blank
- [B] backend/tests/unit/test_version_service_unit.py: tests for `get_build_commit()` set, truncated and unset
- [B] backend/tests/integration/test_version_integration.py: existing exact-body assertions now include `commit`; new set, unset and truncation request tests
- [B] docker-compose.yml: backend service passes `BUILD_COMMIT: ${BUILD_COMMIT:-}`
- [B] .env.example: document `BUILD_COMMIT` (optional, a git sha set at build time, unset means `unknown`)
- [Docs] docs/DEVELOPMENT.md: one line documenting the optional `BUILD_COMMIT` variable (run configuration change), and that `GET /api/version` reports its first 12 characters

No dependency is added or changed, so no lockfile is regenerated. README.md needs no edit: it lists no environment variables and no endpoints. `backend/app/main.py` is deliberately not in this manifest (the version router is already registered). No E2E spec is planned: no criterion involves the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `Settings.build_commit` parsing (set, unset, blank); `get_build_commit()` (set short value, 40-char sha truncated to 12, unset gives `unknown`) with `BUILD_COMMIT` controlled by `monkeypatch`; `VersionResponse` field contract.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (test_config_unit.py, test_version_service_unit.py, test_version_schema_unit.py)
- Integration tests: full HTTP cycle on `GET /api/version` through the session `client` fixture with `BUILD_COMMIT` set, unset and a full sha; the two existing TEST-05 tests updated to the new body. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. E2E is ENABLED but no criterion requires navigation or interaction through the UI; the frontend does not consume `/api/version` (`testing_standards.md` Section 6, fourth question asked per criterion).
  - Directory: e2e/tests/
  - File: none (would be TEST-09_version_build_commit.spec.ts)
- UAT scenarios: one scenario per criterion plus an edge case (full 40-character sha truncated), API-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}` | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router response shape, checked on the real HTTP cycle |
| 2 | `commit` comes from `BUILD_COMMIT` (default `"unknown"`), first 12 characters only, never a literal in the router | Integration | `test_get_version_reports_build_commit_from_environment`, `test_get_version_truncates_full_sha_commit_to_twelve_characters`, `test_get_build_commit_truncates_full_sha_to_twelve_characters` | verifying it needs no navigation or interaction: it is configuration resolution, asserted by changing the environment and reading the response |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_declares_version_and_commit_as_required_strings` | verifying it needs no navigation or interaction: it is a schema declaration |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_get_build_commit_returns_configured_commit`, `test_get_build_commit_returns_unknown_when_unset`, `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is a statement about the test suite itself, satisfied by the named unit and integration tests passing |

Further tests the builder writes (edge cases, not criterion-mapping): `test_settings_build_commit_treats_blank_value_as_unset` (parametrized over `""`, `"   "`), `test_post_version_returns_405_method_not_allowed` (existing), `test_get_version_answers_when_database_url_is_unset` (existing, body updated to include `commit`).

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with version and commit | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | commit from BUILD_COMMIT, default unknown, max 12 chars | covered at Integration, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When a client sends GET /api/version, Then commit equals the sha's first 12 characters; Given BUILD_COMMIT is unset, Then commit is unknown |
| 3 | Pydantic schema in backend/app/schemas/ | covered at Unit, see Criterion coverage | Given the backend source, When a reviewer opens backend/app/schemas/version.py, Then VersionResponse declares version and commit |
| 4 | tests cover set and unset paths | covered at Unit, see Criterion coverage | Given the backend test suite, When the version unit and integration tests run, Then they pass |

## Manual verification plan
This feature has no UI. Every criterion is verified through an HTTP call or by reading the code and test run, which is the observable check named in each block.

### Criterion 1: `GET /api/version` returns 200 with `{"version": "<string>", "commit": "<string>"}`
Prerequisites: the stack is up with `docker compose up -d --build` from the repo root, `BUILD_COMMIT` not exported in your shell.
1. Run `curl -s -i http://localhost:8010/api/version` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body → it is exactly two keys, for example `{"version":"0.1.0","commit":"unknown"}`, where `version` matches `[project].version` in `backend/pyproject.toml`.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters only
Prerequisites: the stack can be restarted from the repo root.
1. Run `docker compose up -d --force-recreate backend` with `BUILD_COMMIT` unset, then `curl -s http://localhost:8010/api/version` → the body shows `"commit":"unknown"`.
2. Run `BUILD_COMMIT=abc1234 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` → the body shows `"commit":"abc1234"`.
3. Run `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up -d --force-recreate backend`, then `curl -s http://localhost:8010/api/version` → the body shows `"commit":"3f9c2ab71d04"` (12 characters).
4. Open `backend/app/routers/version.py` → the router passes `commit=get_build_commit()` and contains no quoted commit value.
5. Run `docker compose up -d --force-recreate backend` again with `BUILD_COMMIT` unset → the body is back to `"commit":"unknown"`.

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Not verifiable through a UI. Observable check:
1. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.
2. Open `http://localhost:8010/docs` in a browser and expand `GET /api/version` → the 200 response schema is `VersionResponse` with the two string fields `version` and `commit`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: a PostgreSQL reachable at the `DATABASE_URL` in `.env.example` (the compose `db` service is enough), since the shared conftest is loaded.
1. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Read the test names in those files → `test_get_build_commit_returns_configured_commit` and `test_get_version_reports_build_commit_from_environment` cover the set path; `test_get_build_commit_returns_unknown_when_unset` and `test_get_version_reports_unknown_commit_when_build_commit_unset` cover the unset path.
