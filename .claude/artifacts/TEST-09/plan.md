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
- [ ] 2. `commit` comes from one declared source (an environment variable set at build time, default `"unknown"`), never a string typed into the router. As clarified on the ticket: when `BUILD_COMMIT` is longer than 12 characters, `commit` returns only its first 12.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
- [ ] 4. Unit and integration tests cover the set and unset commit paths.

## Re-Plan Feedback
- Comment (tracker, 2026-10-05, the only non-framework comment in the thread of 77): "Clarification from review: when BUILD_COMMIT is longer than 12 characters, `commit` returns only its first 12. A full 40-character sha is what CI passes in." → Addressed by: it amends criterion 2 (it adds a rule the description is silent on, and a comment overrides the description where they differ). `get_build_commit()` in `backend/app/services/version_service.py` returns the first 12 characters when the configured value is longer than 12, and returns shorter values (including the default `unknown`) unchanged. Assumptions recorded: (a) surrounding whitespace is stripped before the length check, and a blank or whitespace-only `BUILD_COMMIT` counts as unset and yields `unknown`, matching how `CORS_ORIGINS` treats a blank value in `backend/app/core/config.py`; (b) no hex validation or lower-casing is applied, because the clarification asks for neither; (c) exactly 12 characters is returned unchanged.
- Comment (tracker, 76 framework notes starting `mayker-dev`): not acted on as requirements; they record earlier, now-reset PRs. Two facts in them were re-checked against main @ db7ed11a rather than trusted: `backend/app/main.py` already registers the version router (TEST-05, confirmed in the file), so this plan does not touch it despite the description's note; and no CI workflow sets `BUILD_COMMIT`, which stays out of scope (see Plan Overview).
- Merged since the last plan: n/a (fresh plan, branched from current main db7ed11a; main was reset and the old remote branch is stale and not used).

## Plan Overview
Backend only. `GET /api/version` already exists on main (TEST-05) and returns `{"version": ...}` through `VersionResponse`. This item extends it with a `commit` field:

1. `backend/app/core/config.py` declares the one source: a `build_commit` setting read per call from the `BUILD_COMMIT` environment variable, stripped, with blank or unset falling back to `DEFAULT_BUILD_COMMIT = "unknown"` (same shape as `cors_origins`, so the settings module keeps one way of reading environment values, the settings-module invariant in `coding_standards.md`).
2. `backend/app/services/version_service.py` adds `get_build_commit()`, which reads `get_settings().build_commit` and applies the 12-character rule (`BUILD_COMMIT_LENGTH = 12`).
3. `backend/app/schemas/version.py` adds `commit: str` to `VersionResponse`.
4. `backend/app/routers/version.py` passes `commit=get_build_commit()`; the router contains no commit literal.
5. `docker-compose.yml` passes `BUILD_COMMIT: ${BUILD_COMMIT:-}` through to the backend container (empty means unset, so the default lives only in `config.py`), and `.env.example` documents the optional key, which `README.md` line 70 already claims it holds.

`backend/app/main.py` is not modified: the version router is already registered. Wiring a CI or deploy workflow to set `BUILD_COMMIT` to the real sha is not in any criterion and is not planned (no gold plating); until something sets it, a running backend reports `unknown`, which criterion 2 defines as correct.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/version` (existing, extended): returns version plus build commit.
- Service layer: `get_build_commit() -> str` in `backend/app/services/version_service.py`, with module constant `BUILD_COMMIT_LENGTH = 12`. Reads `get_settings().build_commit` per call (no caching, so a changed environment is seen by the next request and by tests using `monkeypatch`), returns `value[:BUILD_COMMIT_LENGTH]`. `get_app_version()` is unchanged.
- Settings: `backend/app/core/config.py` gains `DEFAULT_BUILD_COMMIT = "unknown"`, a helper `_read_build_commit() -> str` (strip `os.environ.get("BUILD_COMMIT") or ""`, return it or the default) and a `Settings.build_commit: str` field using `field(default_factory=_read_build_commit)`. Module docstring line naming TEST-09.
- Repository layer: none, the endpoint touches no database.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/version`
- Request: no body, no parameters.
- Response: 200, `application/json`, schema `VersionResponse` (`version: str`, `commit: str`, both required).

```json
{"version": "0.1.0", "commit": "0123456789ab"}
```

With `BUILD_COMMIT` unset or blank:

```json
{"version": "0.1.0", "commit": "unknown"}
```

- Errors: `POST /api/version` stays 405 (existing behaviour, unchanged).

## Technology Selection
- `BUILD_COMMIT` reading: chose the standard library `os.environ` inside the existing dataclass `Settings` over adding `pydantic-settings` (not installed) or reading the variable in the service, because the settings module already reads every environment value this way and the settings-module invariant in `coding_standards.md` asks for one way per module, with a documented default.
- 12-character truncation: chose a plain string slice in the service over any helper or dependency; no alternative is needed.
- `commit` field: chose a field on the existing Pydantic `VersionResponse` (already installed) over a new schema class.
- No net-new dependency is added; `backend/pyproject.toml` and `backend/uv.lock` are untouched.

## File Manifest
### New files
- [G] e2e/uat/scenarios/TEST-09_version_build_commit.feature: Gherkin scenarios, one per criterion plus the blank-value edge case
- [G] e2e/uat/scripts/TEST-09_version_build_commit_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-09/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/core/config.py: add `DEFAULT_BUILD_COMMIT`, `_read_build_commit()` and `Settings.build_commit`
- [B] backend/app/services/version_service.py: add `BUILD_COMMIT_LENGTH` and `get_build_commit()`
- [B] backend/app/schemas/version.py: add `commit: str` to `VersionResponse`
- [B] backend/app/routers/version.py: return `commit=get_build_commit()` alongside the version
- [B] backend/tests/unit/test_config_unit.py: tests for `build_commit` set, unset and blank
- [B] backend/tests/unit/test_version_service_unit.py: tests for `get_build_commit()` truncation, exact length, shorter value and default
- [B] backend/tests/integration/test_version_integration.py: update the two existing body assertions to include `commit`; add set-commit, unset-commit and schema tests
- [B] docker-compose.yml: pass `BUILD_COMMIT: ${BUILD_COMMIT:-}` to the backend service environment
- [B] .env.example: document the optional `BUILD_COMMIT` key (commented, empty means `unknown`)

No dependency changes, so no lockfile is regenerated. `README.md` already lists `BUILD_COMMIT` as an optional `.env.example` key and `docs/DEVELOPMENT.md` lists no per-variable configuration, so neither needs an edit. No E2E spec is produced: no criterion needs the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: settings parsing of `BUILD_COMMIT` (set, unset, blank, whitespace-padded) and the service's 12-character rule (longer, exactly 12, shorter, default), with the environment set through `monkeypatch`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing files `test_config_unit.py`, `test_version_service_unit.py`)
- Integration tests: full HTTP cycle on `GET /api/version` with `BUILD_COMMIT` set to a 40-character sha and unset, plus the OpenAPI schema check that the response model is `VersionResponse` with both fields. The existing `POST` 405 test stays as the error case.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. Toggle is ENABLED, but no acceptance criterion involves navigation or interaction through the UI; the frontend does not call `/api/version` on main.
  - Directory: e2e/tests/
  - File: none (would be TEST-09_version_build_commit.spec.ts)
- UAT scenarios: one per criterion plus the blank-value edge case.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/version` returns 200 with version and commit strings | Integration | `test_get_version_returns_200_with_version_from_pyproject`, `test_get_version_returns_build_commit_when_set` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `commit` comes from one declared env source, default `unknown`, first 12 characters when longer | Unit | `test_settings_build_commit_reads_env_value`, `test_settings_build_commit_defaults_to_unknown_when_unset`, `test_settings_build_commit_treats_blank_value_as_unset`, `test_get_build_commit_truncates_full_sha_to_12_characters`, `test_get_build_commit_returns_exactly_12_characters_unchanged`, `test_get_build_commit_returns_shorter_value_unchanged` | verifying it needs no navigation or interaction: it is a settings and service rule |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_version_openapi_schema_declares_version_and_commit` | verifying it needs no navigation or interaction: it is the router's declared response model |
| 4 | Unit and integration tests cover the set and unset commit paths | Integration | `test_get_version_returns_build_commit_when_set`, `test_get_version_reports_unknown_commit_when_build_commit_unset`, `test_get_build_commit_returns_unknown_when_unset` | verifying it needs no navigation or interaction: it is the presence of set and unset tests at both backend tiers |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/version` returns 200 with version and commit | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/version, Then the status is 200 and the body has string fields version and commit |
| 2 | `commit` from `BUILD_COMMIT`, default `unknown`, first 12 characters | covered at Unit, see Criterion coverage | Given BUILD_COMMIT is a 40-character sha, When GET /api/version is requested, Then commit is its first 12 characters; Given BUILD_COMMIT is unset, Then commit is "unknown" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When /openapi.json is read, Then GET /api/version responds with VersionResponse declaring version and commit |
| 4 | Set and unset paths tested | covered at Integration, see Criterion coverage | Given the backend test suites, When they run, Then the set and unset BUILD_COMMIT tests pass |

## Manual verification plan
This item has no UI: every criterion is checked against the running backend on `http://localhost:8010` with `curl` or the browser address bar, or by running the named tests.

### Criterion 1: `GET /api/version` returns 200 with version and commit strings
Prerequisites: the stack is running from the repo root with `docker compose up -d --build`, and `BUILD_COMMIT` is not set in your shell or `.env`.
1. Run `curl -s -o /dev/null -w "%{http_code}\n" http://localhost:8010/api/version` → prints `200`.
2. Run `curl -s http://localhost:8010/api/version` → prints `{"version":"0.1.0","commit":"unknown"}`; both values are strings.

### Criterion 2: `commit` comes from `BUILD_COMMIT`, default `unknown`, first 12 characters when longer
Prerequisites: the stack from Criterion 1 is running.
1. Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` from the repo root → the backend container is recreated.
2. Run `curl -s http://localhost:8010/api/version` → prints `{"version":"0.1.0","commit":"0123456789ab"}` (the first 12 of the 40 characters).
3. Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `abc1234`, unchanged.
4. Run `BUILD_COMMIT="   " docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` → `commit` is `unknown`.
5. Open `backend/app/routers/version.py` → it contains no commit string literal; the value comes from `get_build_commit()`.
6. Run `docker compose up -d backend` with `BUILD_COMMIT` unset to restore the default.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack is running.
1. Open `http://localhost:8010/docs` in a browser, expand `GET /api/version` → the 200 response shows schema `VersionResponse` with required string fields `version` and `commit`.
2. Open `backend/app/schemas/version.py` → `VersionResponse` declares `version: str` and `commit: str`.

### Criterion 4: unit and integration tests cover the set and unset commit paths
Prerequisites: a Postgres reachable through `DATABASE_URL` (see `.env.example`) for the integration tier.
1. Run `uv run --directory backend pytest -q tests/unit/test_config_unit.py tests/unit/test_version_service_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Run `DATABASE_URL=postgresql://tasknotes:tasknotes@localhost:5442/tasknotes uv run --directory backend pytest -q tests/integration/test_version_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0.
3. Confirm in the test output (`-v`) that `test_get_version_returns_build_commit_when_set` and `test_get_version_reports_unknown_commit_when_build_commit_unset` both ran and passed.
