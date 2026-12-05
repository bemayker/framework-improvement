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
- [ ] 2. `commit` comes from one declared source (the `BUILD_COMMIT` environment variable, default `"unknown"`), never a string typed into the router; when `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12 (amended by the tracker comment below).
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: criterion 2 now carries the 12-character rule; the variable is named `BUILD_COMMIT` (the comment's name, the description named none); the service layer truncates with `value[:12]`, so a value of 12 characters or fewer (including the `"unknown"` default) passes through unchanged; unit and integration tests assert a 40-character sha resolves to its first 12 characters. The comment's statement that CI passes the full sha is read as context, not as a request to edit any CI workflow: no workflow in this repo sets `BUILD_COMMIT` today and none is changed here.
- Assumption (no comment covers it): a `BUILD_COMMIT` that is set but blank or whitespace-only is treated as unset and resolves to `"unknown"`, and surrounding whitespace is stripped, mirroring how `CORS_ORIGINS` already treats a blank value in `backend/app/core/config.py`. Without this, a compose passthrough of an unset host variable would report `""` as the commit.
- Merged since the last plan: n/a (fresh plan, no earlier plan for TEST-09).

## Plan Overview
The endpoint already exists: TEST-05 shipped `GET /api/version` (`backend/app/routers/version.py`, `backend/app/services/version_service.py`, `backend/app/schemas/version.py`) returning `{"version": ...}`, and `backend/app/main.py` line 56 already registers `version_router`. The feature note's "registers a router in main.py" is therefore already true on main, so **this plan does not edit `backend/app/main.py`** (which also keeps it clear of BUG-01, planned concurrently).

TEST-09 extends that slice by one field:
- `Settings` in `backend/app/core/config.py` gains `build_commit`, read per call from `BUILD_COMMIT` with the documented default `"unknown"` (the one declared source, same shape as `database_url` and `cors_origins`).
- `version_service.py` gains `get_build_commit()`, which returns the settings value truncated to its first 12 characters.
- `VersionResponse` gains `commit: str`; the router fills it from `get_build_commit()`.
- `docker-compose.yml` passes `BUILD_COMMIT` through to the backend container and `.env.example` documents it, so a value set when the stack is built reaches the running process.
- The existing TEST-05 integration tests assert the exact body `{"version": ...}`; they are updated to the two-field body.

Backend only. No database, no migration, no frontend, no new dependency.

## Frontend Plan
No frontend changes required. Design Reference mode is NONE and this item has no UI.

## Backend Plan
- Endpoints: `GET /api/version` (existing, TEST-05), response extended with `commit`. No new route, no new router registration.
- Settings (`backend/app/core/config.py`): add `DEFAULT_BUILD_COMMIT = "unknown"` and a `_read_build_commit()` helper returning `os.environ.get("BUILD_COMMIT")` stripped, or `DEFAULT_BUILD_COMMIT` when unset or blank; add field `build_commit: str = field(default_factory=_read_build_commit)` with a one-line comment naming the variable and its default. Read per call like the other fields, so tests can `monkeypatch.setenv` after import.
- Service layer (`backend/app/services/version_service.py`): add `COMMIT_LENGTH = 12` and `get_build_commit() -> str`, returning `get_settings().build_commit[:COMMIT_LENGTH]`, with a docstring saying why 12 (the tracker clarification). Truncation lives here, not in settings, so settings stays a pure environment read and the rule is unit-testable on its own. Update the module docstring to name TEST-09.
- Router (`backend/app/routers/version.py`): `return VersionResponse(version=get_app_version(), commit=get_build_commit())`; update the docstrings to mention the commit. No literal commit string anywhere in the router.
- Schema (`backend/app/schemas/version.py`): add `commit: str` to `VersionResponse`, docstring updated.
- Runtime wiring: `docker-compose.yml` backend `environment:` gains `BUILD_COMMIT: ${BUILD_COMMIT:-}` (blank when the host does not set it, which the settings helper resolves to `"unknown"`, so the default has one source: `config.py`). `.env.example` gains a commented `BUILD_COMMIT=` entry under a `--- Build ---` heading explaining it is optional, normally the full git sha set by CI, and reported truncated to 12 characters.
- Repository layer: none.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no query parameters.
- Response: 200, `application/json`, schema `VersionResponse`:

```json
{"version": "0.1.0", "commit": "3f9c2a1b7d4e"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

With `BUILD_COMMIT=3f9c2a1b7d4e8f60a1b2c3d4e5f60718293a4b5c` (40 characters) the `commit` field is `3f9c2a1b7d4e`. With `BUILD_COMMIT=abc123` (6 characters) it is `abc123`.

## Technology Selection
- Commit source: chose `os.environ` read through the existing `Settings` dataclass (stdlib, the pattern `config.py` already uses) over adding `pydantic-settings`, because the existing settings module reads every environment value this way and a new dependency for one string is not warranted.
- Truncation: chose plain string slicing (`value[:12]`, language built-in) over any helper or library; no alternative is needed.
- Response schema: extended the existing Pydantic `VersionResponse` (installed dependency, already used) rather than a new schema module.
- No net-new component, module or dependency beyond those three lines; no new test framework or fixture.

## File Manifest
### New files
- [B] backend/tests/unit/test_version_schema_unit.py: unit test asserting `VersionResponse` declares `version` and `commit` as required string fields (criterion 3)
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the 40-character truncation edge case
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-09/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and the `build_commit` settings field read per call from `BUILD_COMMIT`
- [B] backend/app/services/version_service.py: add `COMMIT_LENGTH` and `get_build_commit()` returning the settings value truncated to 12 characters
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: fill `commit` from `get_build_commit()`
- [B] backend/tests/unit/test_version_service_unit.py: add set, unset and truncation tests for `get_build_commit()`
- [B] backend/tests/unit/test_config_unit.py: add `BUILD_COMMIT` resolution tests (set, unset, blank)
- [B] backend/tests/integration/test_version_integration.py: update the two exact-body assertions to the two-field body and add set and unset commit request tests
- [B] docker-compose.yml: pass `BUILD_COMMIT` through to the backend service as `${BUILD_COMMIT:-}`
- [B] .env.example: document the optional `BUILD_COMMIT` variable

No dependency changes, so no lockfile (`backend/uv.lock`, `package-lock.json`) is regenerated.
Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: README's project-structure tree already describes `.env.example` as carrying an optional `BUILD_COMMIT`, which this item makes true, and DEVELOPMENT.md keeps no per-variable list (it points at `.env.example`).
`backend/app/main.py` is deliberately absent: `version_router` is already registered there (line 56).

## Testing Strategy
- Unit tests: `get_build_commit()` in the service layer (set value returned, value of 12 characters or fewer unchanged, 40-character sha truncated to 12, unset resolves to `"unknown"`); `Settings.build_commit` resolution in `config.py` (env value read and stripped, unset uses default, blank uses default); `VersionResponse` field declaration.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/version` full HTTP cycle with `BUILD_COMMIT` set to a 40-character sha (body carries its first 12), and with it unset (body carries `"unknown"`); existing TEST-05 tests updated to the two-field body; existing 405 test unchanged. Tests set or delete the variable with `monkeypatch` and use the session `client` fixture, which works because settings are read per request.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. The feature is backend only and no criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, fourth question, asked per criterion below), so Phase D writes no spec.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one Gherkin scenario per criterion plus the truncation edge case, verified against the API response, not a page.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_answers_when_database_url_is_unset` | verifying it needs no navigation or interaction: it is a router request/response cycle with no UI |
| 2 | `commit` comes from `BUILD_COMMIT`, default `"unknown"`, truncated to its first 12 characters | Unit | `test_get_build_commit_truncates_full_sha_to_first_12_characters`, `test_get_build_commit_returns_short_value_unchanged`, `test_get_build_commit_returns_unknown_when_build_commit_unset`, `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset` | verifying it needs no navigation or interaction: it is a settings resolution and a service rule |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_version_response_schema_declares_version_and_commit` | verifying it needs no navigation or interaction: it is a schema declaration |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_reports_truncated_commit_when_build_commit_set`, `test_get_version_reports_unknown_commit_when_build_commit_unset` | verifying it needs no navigation or interaction: the set and unset paths are observable on the HTTP response; the unit half is the criterion 2 row |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/version` returns 200 with `version` and `commit` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the response is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `"unknown"`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version is requested, Then commit equals the sha's first 12 characters; Given BUILD_COMMIT is unset, Then commit equals unknown |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document at /openapi.json, When the VersionResponse schema is read, Then it declares version and commit as required strings |
| 4 | Set and unset commit paths tested | covered at Integration, see Criterion coverage | Given the backend test suite, When the version unit and integration tests run, Then the run passes |

## Manual verification plan
This item has no UI: every criterion is verified against the HTTP response or the test run, from a terminal at the repository root.

### Criterion 1: `GET /api/version` returns 200 with `version` and `commit` strings
Prerequisites: `uv` installed; port 8011 free; no `BUILD_COMMIT` exported in the shell.
1. Run `uv run --directory backend uvicorn app.main:app --port 8011` → the log shows `Uvicorn running on http://127.0.0.1:8011` (a warning that DATABASE_URL is not set is expected and harmless).
2. In a second terminal run `curl -i http://127.0.0.1:8011/api/version` → status line `HTTP/1.1 200 OK`, header `content-type: application/json`, body `{"version":"0.1.0","commit":"unknown"}`.
3. Stop the server with Ctrl+C.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `"unknown"`, first 12 characters
Prerequisites: as for criterion 1.
1. Run `BUILD_COMMIT=3f9c2a1b7d4e8f60a1b2c3d4e5f60718293a4b5c uv run --directory backend uvicorn app.main:app --port 8011` → server starts.
2. Run `curl -s http://127.0.0.1:8011/api/version` → body `{"version":"0.1.0","commit":"3f9c2a1b7d4e"}` (the sha's first 12 characters, not all 40).
3. Stop the server, restart it with `BUILD_COMMIT=abc123` in front of the same command, and repeat the curl → `"commit":"abc123"` (a short value is returned unchanged).
4. Stop the server, restart it with `BUILD_COMMIT=` (blank) in front of the same command, and repeat the curl → `"commit":"unknown"`.
5. Open `backend/app/routers/version.py` → no commit string literal appears; `commit` is filled from `get_build_commit()`. Open `backend/app/core/config.py` → `BUILD_COMMIT` and the default `"unknown"` are declared there and nowhere else.

### Criterion 3: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the server from criterion 1 running on port 8011.
1. Open `http://127.0.0.1:8011/docs` in a browser and expand `GET /api/version` → the 200 response schema is `VersionResponse` with `version` (string) and `commit` (string), both required.
2. Open `backend/app/schemas/version.py` → `class VersionResponse(BaseModel)` declares `version: str` and `commit: str`.

### Criterion 4: Unit and integration tests cover the set and unset commit paths
Prerequisites: the run's test database started per `CLAUDE.md` Backing Services, and its connection string exported as `DATABASE_URL` (the integration tier skips without it locally).
1. Run `uv run --directory backend pytest -q tests/unit/test_version_service_unit.py tests/unit/test_config_unit.py tests/unit/test_version_schema_unit.py tests/integration/test_version_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Read the test names in `tests/unit/test_version_service_unit.py` and `tests/integration/test_version_integration.py` → both files contain a test for `BUILD_COMMIT` set and a test for it unset.
