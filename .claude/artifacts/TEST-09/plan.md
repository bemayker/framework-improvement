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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, set at build time, default `"unknown"`), never a string typed into the router; when the value is longer than 12 characters only its first 12 are returned (tracker comment, below).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: the service layer truncates the configured value to its first 12 characters (`version_service.get_build_commit`); a value of 12 characters or fewer is returned unchanged, and the `"unknown"` default (7 characters) is never affected. Criterion 2 above carries the amendment, and dedicated unit and integration tests pin the 40-to-12 case and the exactly-12 boundary.
- Assumption (no comment covers it): a `BUILD_COMMIT` that is set but blank or whitespace-only is treated as unset and yields `"unknown"`, the same fallback shape `CORS_ORIGINS` already uses in `backend/app/core/config.py`. Surrounding whitespace is stripped before truncation.
- Observation: `backend/app/main.py` already registers the version router (TEST-05), so this item does NOT change `main.py`; the feature note's "Registers a router in main.py" is already satisfied on main at 88fbe6e4. This keeps TEST-09 disjoint from BUG-01 on that file.
- Observation: `README.md` (line 70) and `docs/DEVELOPMENT.md` (line 28) already describe `BUILD_COMMIT` as an optional build argument of the backend image whose first 12 characters `GET /api/version` reports, but neither `backend/Dockerfile`, `docker-compose.yml` nor `.env.example` carries it on main (sandbox reset). This plan adds those three so the docs become true rather than editing the docs.

## Plan Overview
Extend the existing `GET /api/version` endpoint (TEST-05) with a `commit` field. The value has one declared source: a new `build_commit` field on `Settings` in `backend/app/core/config.py`, read per call from the `BUILD_COMMIT` environment variable with the documented default `"unknown"`. The version service exposes `get_build_commit()`, which reads that setting and returns its first 12 characters. The `VersionResponse` Pydantic schema gains `commit: str`, and the router fills it from the service. The backend image receives the value at build time through a `BUILD_COMMIT` build argument (`backend/Dockerfile` `ARG` promoted to `ENV`, wired from `docker-compose.yml` build args, documented in `.env.example`). Backend only; no frontend, no database, no migration.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, `backend/app/routers/version.py`): response now also carries `commit`. No new endpoint, no new router, no `main.py` change.
- Config (`backend/app/core/config.py`):
  - Add module constant `DEFAULT_BUILD_COMMIT = "unknown"`.
  - Add `_read_build_commit() -> str`: returns `os.environ.get("BUILD_COMMIT")` stripped, or `DEFAULT_BUILD_COMMIT` when unset or blank. One-line docstring.
  - Add field `build_commit: str = field(default_factory=_read_build_commit)` to `Settings`, with a one-line comment that it is set at image build time (Dockerfile ARG) and read per call like `cors_origins`. This keeps the module's invariant: every deployment-dependent value reads the environment with a documented default.
- Service layer (`backend/app/services/version_service.py`):
  - Add constant `COMMIT_LENGTH = 12` (why-comment: CI passes a full 40-character sha; clients get the short form).
  - Add `get_build_commit() -> str`: returns `get_settings().build_commit[:COMMIT_LENGTH]`. Docstring. No string literal for the commit lives here or in the router; the default lives only in config.
  - Update the module docstring to name TEST-09 alongside TEST-05.
- Schema (`backend/app/schemas/version.py`): add `commit: str` to `VersionResponse`; update the docstring to name TEST-09.
- Router (`backend/app/routers/version.py`): `return VersionResponse(version=get_app_version(), commit=get_build_commit())`; update the docstring ("Return the running application's version and build commit.").
- Build-time wiring:
  - `backend/Dockerfile`: `ARG BUILD_COMMIT=unknown` then `ENV BUILD_COMMIT=${BUILD_COMMIT}`, placed right before `EXPOSE 8010`, after the final `uv sync`, so a changing sha never invalidates the dependency cache layers.
  - `docker-compose.yml` → `services.backend.build`: add `args: BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`. Do not also add it under `environment:` (one value, one source: the image ENV).
  - `.env.example`: new `# --- Build ---` block with a commented explanation and `BUILD_COMMIT=` left empty (empty means `unknown`).
- Repository layer: none.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters.
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

  With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

  `version` is unchanged from TEST-05 (package metadata of `task-notes-backend`, `"unknown"` when not installed). `commit` is the first 12 characters of `BUILD_COMMIT`, or the whole value when it has 12 characters or fewer. `POST /api/version` still returns 405.

## Technology Selection
- `BUILD_COMMIT` reading in `Settings`: chose stdlib `os.environ` with a dataclass `default_factory`, the pattern `config.py` already uses for `DATABASE_URL` and `CORS_ORIGINS`, over adding `pydantic-settings` (a new dependency for what two lines do).
- 12-character truncation: chose a stdlib string slice over any sha-parsing helper or library, because the rule is purely positional.
- Build-time injection: chose a native Docker `ARG` promoted to `ENV` plus a Compose `build.args` entry over a generated version file or a build script, because both tools are already installed and read the variable natively.
- `VersionResponse.commit`: extends the existing Pydantic model (installed dependency) over a new schema class.
- No new dependency, so no lockfile changes.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit tests that `VersionResponse` declares `version` and `commit` as required strings (criterion 3).
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the 40-to-12 truncation edge case.
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/core/config.py: `DEFAULT_BUILD_COMMIT`, `_read_build_commit()`, `Settings.build_commit`.
- [B] backend/app/services/version_service.py: `COMMIT_LENGTH` and `get_build_commit()`; module docstring names TEST-09.
- [B] backend/app/schemas/version.py: `commit: str` on `VersionResponse`.
- [B] backend/app/routers/version.py: response carries `commit` from the service.
- [B] backend/Dockerfile: `ARG BUILD_COMMIT=unknown` and `ENV BUILD_COMMIT=${BUILD_COMMIT}`.
- [B] docker-compose.yml: `BUILD_COMMIT` build arg on the backend service.
- [B] .env.example: documented, empty `BUILD_COMMIT` entry.
- [B] backend/tests/unit/test_config_unit.py: set, unset and blank `BUILD_COMMIT` tests.
- [B] backend/tests/unit/test_version_service_unit.py: `get_build_commit` set, truncation, boundary and unset tests.
- [B] backend/tests/integration/test_version_integration.py: existing exact-body assertions updated to include `commit`; new set, truncated and unset commit tests.

No dependency changes, so no lockfile entry. `README.md` and `docs/DEVELOPMENT.md` need no edit: both already describe `BUILD_COMMIT` as an optional backend build argument whose first 12 characters `GET /api/version` reports, which this change makes true. `backend/app/main.py` is not changed: the version router is already registered.

## Testing Strategy
- Unit tests: `Settings.build_commit` resolution (set, unset, blank), `version_service.get_build_commit` (set short value, 40-character truncation, exactly-12 boundary, unset), `VersionResponse` field declarations. Environment set with `monkeypatch.setenv` / `delenv`; no database.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP cycle on `GET /api/version` through the shared `client` fixture (session-scoped; the router reads settings per request, so `monkeypatch` changes are visible): body shape with both keys, a 40-character `BUILD_COMMIT` reported as its first 12 characters, unset reported as `unknown`. The two existing TEST-05 tests that assert the exact body `{"version": ...}` are updated to expect `commit` too (`unknown` with the variable deleted), otherwise they fail.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. No criterion involves navigation or interaction through the UI (the endpoint has no frontend consumer on main), so no spec under e2e/tests/.
  - Directory: e2e/tests/
  - File: none
- UAT scenarios: one scenario per criterion plus the truncation edge case, API-level steps.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_and_commit` | verifying it needs no navigation or interaction: it is a router request/response behaviour |
| 2 | `commit` comes from `BUILD_COMMIT` (default `unknown`), first 12 characters when longer, never a router literal | Unit | `test_get_settings_reads_build_commit_from_environment`, `test_get_settings_build_commit_defaults_to_unknown_when_unset`, `test_get_settings_build_commit_defaults_to_unknown_when_blank`, `test_get_build_commit_truncates_a_40_character_sha_to_12`, `test_get_build_commit_keeps_a_12_character_value_unchanged`, `test_get_version_reports_first_12_characters_of_build_commit` | verifying it needs no navigation or interaction: it is configuration resolution plus a service rule, checked end to end at the router by the integration test listed |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_declares_version_and_commit_as_required_strings` | verifying it needs no navigation or interaction: it is a schema declaration |
| 4 | Unit and integration tests cover the set and unset commit paths | Unit | `test_get_build_commit_returns_configured_commit_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_first_12_characters_of_build_commit`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: it is the presence of set and unset tests at the unit and integration tiers, which these ids are |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `unknown`, first 12 characters | covered at Unit, see Criterion coverage | Given the backend was started with BUILD_COMMIT set to a 40-character sha, When a client requests GET /api/version, Then commit equals the sha's first 12 characters; and Given BUILD_COMMIT is unset, Then commit is unknown |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the API's OpenAPI document, When a reader opens the VersionResponse schema, Then it lists version and commit as required strings |
| 4 | Set and unset paths tested | covered at Unit, see Criterion coverage | Given the backend test suites, When they are run, Then the run passes and includes the set and unset commit tests |

## Manual verification plan
This feature has no UI: every check below is a terminal command against the running backend, run from the repository root.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit`
Prerequisites: the backend is installed (`uv sync --directory backend`), port 8010 is free, no `BUILD_COMMIT` exported in the shell.
1. Run `uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the log ends with `Uvicorn running on http://127.0.0.1:8010` (a warning that DATABASE_URL is not set is expected and harmless here).
2. In a second terminal run `curl -i http://localhost:8010/api/version` → the status line is `HTTP/1.1 200 OK` and the body is `{"version":"0.1.0","commit":"unknown"}` (`version` is the `[project].version` of `backend/pyproject.toml`).
3. Stop the server with Ctrl+C → the process exits.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer
Prerequisites: as for Criterion 1, server stopped.
1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 uv run --directory backend uvicorn app.main:create_app --factory --port 8010` → the server starts on port 8010.
2. Run `curl -s http://localhost:8010/api/version` → the body is `{"version":"0.1.0","commit":"0123456789ab"}`: the first 12 characters of the 40-character value, not the whole sha.
3. Stop the server, restart it with `BUILD_COMMIT=abc1234` in front of the same command, and repeat the curl → `commit` is `abc1234`, unchanged, because it is shorter than 12 characters.
4. Stop the server, restart it with `BUILD_COMMIT=` (empty) in front of the same command, and repeat the curl → `commit` is `unknown`.
5. Run `grep -n BUILD_COMMIT backend/app/routers/version.py` → no output: the router names no commit value; the variable is read only in `backend/app/core/config.py`.
6. Optional, with Docker available: run `BUILD_COMMIT=fedcba9876543210fedcba9876543210fedcba98 docker compose build backend` then `docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `fedcba987654`. Run `docker compose down` afterwards.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the server from Criterion 1 running with no `BUILD_COMMIT`.
1. Open `http://localhost:8010/docs` in a browser → the Swagger UI lists `GET /api/version`.
2. Expand `GET /api/version` and open the 200 response schema → it is `VersionResponse` with `version` (string, required) and `commit` (string, required).
3. Open `backend/app/schemas/version.py` → the class `VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a PostgreSQL instance reachable through `DATABASE_URL` for the integration tier (the CLAUDE.md Backing Services recipe).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0.
3. Run `uv run --directory backend pytest -q -k "build_commit or commit"` and read the collected names with `-v` added → they include `test_get_build_commit_returns_configured_commit_when_set`, `test_get_build_commit_returns_unknown_when_unset`, `test_get_version_reports_first_12_characters_of_build_commit` and `test_get_version_reports_unknown_commit_when_build_commit_unset`, and the run passes.
