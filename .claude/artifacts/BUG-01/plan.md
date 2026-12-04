# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). **Its reproduction only runs on the deployed environment**: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> ## Defect
>
> On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> ## Reproduction (deployed only)
>
> 1. `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`
> 2. Expected: two different `now` values. Actual: identical values.
>
> Locally both calls differ, because nothing caches them.
>
> ## Acceptance criteria
>
> 1. `GET /api/time` responses carry `Cache-Control: no-store`.
> 2. A test asserts the header on the response.
> 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).
>
> ## Notes
>
> Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete.
>
> Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
- Comment (tracker): none actionable. The item's thread holds 69 comments (three pages: 25, 25, 19), and every one starts with `mayker-dev:` (bot "PR opened" notes from earlier runs), so all were ignored per the dispatch. No human comment overrides the description. → Addressed by: plan follows the description as written.
- Merged since the last plan: n/a (fresh plan, written against main at 9c18fc97; no earlier BUG-01 plan exists in this checkout).
- Assumption (scope, prerequisite): FEAT-1 is `complete` in the tracker, but its `GET /api/time` slice (router, schema, service, tests, main.py registration) is absent from main after the sandbox reset (verified: no `server_time` file under `backend/app/`, and `backend/app/main.py` registers only version, notes and health). The defect cannot be fixed on a route that does not exist, so this plan recreates FEAT-1's slice to FEAT-1's own acceptance criteria (200 with `{"now": ..., "timezone": "UTC"}`, `now` computed per request in UTC with an explicit offset, body defined by a Pydantic schema, unit and integration tests) and adds the fix on top. Nothing beyond FEAT-1's criteria and BUG-01's is added.
- Assumption (serialisation): FEAT-1 asks for "ISO 8601 UTC with an explicit offset". Pydantic v2 serialises an aware UTC `datetime` with a `Z` suffix, so the schema carries `now` as a `str` produced by `datetime.isoformat()` on an aware UTC datetime, which yields the `+00:00` offset form (e.g. `2026-12-04T17:51:15.123456+00:00`).
- Assumption (criterion 3): the deployed host is not named anywhere in the repository, and an edge cache does not exist locally. Criterion 3 is verified by a human after deploy (the item's `mayker:to-verify` route); locally it is covered by its two observable preconditions, the `no-store` header and a per-request `now`, at integration tier.

## Plan Overview
Backend only. Recreate the `GET /api/time` slice (FEAT-1) following the project's router, service, schema layering (`version` is the canonical shape), register it in `backend/app/main.py`, and make the route set `Cache-Control: no-store` on every response so the CDN in front of the deployed API stops caching it. No database, no frontend, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; every response carries `Cache-Control: no-store`. Router `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["time"])`, handler takes FastAPI's `response: Response` parameter and sets `response.headers["Cache-Control"] = "no-store"` before returning the schema instance (the route-level fix the item's Notes point at; no global middleware, which would change every other route's caching).
- Service layer: `backend/app/services/server_time_service.py`, one function `get_server_time() -> datetime` returning `datetime.now(timezone.utc)`, read on every call (never cached at module level), always timezone-aware.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: str`; the router fills `now=get_server_time().isoformat()` and `timezone="UTC"`.
- Repository layer: none (no data access).
- Migrations: none.
- Wiring: `backend/app/main.py` imports the router and adds `app.include_router(server_time_router)`; its module docstring gains one clause naming FEAT-1/BUG-01's registration. Module docstrings per project-standards (feature named, design intent), one-line docstrings on public functions and classes (`ruff` D101-D103 gate).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no parameters.
- Response: 200, header `Cache-Control: no-store`, body `{"now": "2026-12-04T17:51:15.123456+00:00", "timezone": "UTC"}`. Any other method answers 405 (FastAPI default).

## Technology Selection
- Current time: chose the standard library's `datetime.now(timezone.utc)` over adding a time library (e.g. pendulum, arrow), because the stdlib gives an aware UTC datetime and an ISO 8601 `isoformat()` with explicit offset directly.
- Cache directive: chose the native HTTP `Cache-Control: no-store` header set on FastAPI's own `Response` (installed dependency) over a caching middleware or a CDN-specific purge, because one header on one route is what the defect names.
- Response schema: chose Pydantic `BaseModel`, already installed with FastAPI, over a bare dict (FEAT-1 requires a schema).
- Tests: chose the installed pytest and FastAPI `TestClient` over freezegun or similar, because per-call freshness is checkable with pytest's own `monkeypatch` on the service's clock call; no new dependency.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store` on the response
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning an aware UTC datetime per call
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware UTC, explicit offset, read per call)
- [B] backend/tests/integration/test_server_time_integration.py: router tests for status, shape, offset, per-request freshness, the `no-store` header, 405
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script build-feature writes
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring names the registration
- [B] backend/tests/unit/test_main_unit.py: add a test that the app registers `/api/time`

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `server_time_service.get_server_time()`: returns a timezone-aware datetime whose `utcoffset()` is zero (happy path); its `isoformat()` ends in `+00:00`, never naive (edge case); two calls with the clock monkeypatched to return two distinct instants return those two instants, proving the clock is read per call rather than cached (error case for a module-level cache). `create_app()` registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through `TestClient`: 200 with exactly the keys `now` and `timezone`, `timezone == "UTC"`, `now` parses with `datetime.fromisoformat` to an aware datetime with zero offset; the response carries `Cache-Control: no-store`; two requests return different `now` values; `POST /api/time` answers 405. The route needs no database; the tests use the shared `client` fixture as the version tests do.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E is ENABLED per CLAUDE.md, but no criterion requires navigation or interaction through the UI (the route has no frontend surface).
  - Directory: e2e/tests/
  - File: none (no spec; `BUG-01_server_time_edge_cache.spec.ts` would be the name)
- UAT scenarios: one scenario per criterion (header present, test asserting it, two calls differ after deploy) plus an edge-case scenario (a non-GET method answers 405 without a cached body).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP response |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of a passing router test asserting the header |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_returns_a_different_now_on_each_request`, `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: locally there is no edge cache, so the executed coverage is its two preconditions (per-request `now`, `no-store` header); the deployed check is the human `to_verify` step below |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running When a client sends GET /api/time Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header on the response | covered at Integration, see Criterion coverage | Given the backend test suite When the server time integration tests run Then the header test passes |
| 3 | After deploy, two calls a second apart differ | covered at Integration, see Criterion coverage; deployed check is manual | Given the fix is deployed behind the CDN When GET /api/time is called twice a second apart Then the two now values differ |

## Manual verification plan
None of the three criteria has a UI: `/api/time` has no frontend surface, so each block below is a terminal check against the observable HTTP response.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the backend is running locally (`docker compose up -d` from the repository root, or `uv run --directory backend uvicorn app.main:app --port 8000`); no database is needed for this route.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers → a line `cache-control: no-store` is present (header names are case-insensitive).
3. Read the body → JSON of the shape `{"now":"2026-12-04T17:51:15.123456+00:00","timezone":"UTC"}`, with `now` ending in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` → it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the merged fix is deployed to the environment behind the CDN; you know its host (not yet recorded in `docs/DEVELOPMENT.md`; ask the operator for it). Use GET only: a HEAD request answers 405 on this route.
1. Run `curl -si https://{deployed-host}/api/time` → status 200 and a `cache-control: no-store` header; note the `now` value.
2. Wait one second, then run the same command again → status 200, `cache-control: no-store` again.
3. Compare the two `now` values → they differ (the second is about one second later). Identical values mean the edge cache is still serving a stored copy: record the response headers (e.g. `age`, `x-cache`, `cf-cache-status`) and fail the check.
