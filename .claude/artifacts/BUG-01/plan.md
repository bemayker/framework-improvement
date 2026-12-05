# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
- Comment (tracker): about 70 mayker-dev "PR opened" notes from earlier runs, whose PRs were reset away from main → not acted on because none carries feedback on the item; they describe branches that no longer exist on the plan base 2c7227c4.
- Assumption (dependency state, verified against the code): FEAT-1 reads complete in the tracker, but on the plan base 2c7227c4 there is no `backend/app/routers/server_time.py`, no `GET /api/time` route and no registration in `backend/app/main.py` (the sandbox reset removed it; `git log` shows the file last deleted by 2c7227c4). The header cannot be added to a route that does not exist, so this plan recreates the `GET /api/time` slice to FEAT-1's own acceptance criteria (200 with `now` and `timezone`, `now` computed per request in UTC with an explicit offset, body defined by a Pydantic schema) and adds the `Cache-Control: no-store` fix on it. Nothing beyond FEAT-1's criteria and BUG-01's criteria is added. Recorded as a scope change, not gold plating: without it no BUG-01 criterion is reachable.

## Plan Overview
Backend only. Recreate the server-time slice in the project's Router to Service layering (schema, service, router), register the router in `backend/app/main.py`, and set `Cache-Control: no-store` on every `GET /api/time` response so the edge cache stops serving a stale `now`. No database, no frontend, no new dependency.

**main.py: YES, BUG-01 modifies `backend/app/main.py`** (one import plus one `app.include_router(server_time_router)` line). The scheduler must serialize BUG-01's build with TEST-09 if TEST-09's manifest also lists it.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time and sets the response header `Cache-Control: no-store`.
- Schema: `backend/app/schemas/server_time.py` → `ServerTimeResponse(now: str, timezone: str)`, docstrings per the project's documentation convention.
- Service layer: `backend/app/services/server_time_service.py` → `get_server_time() -> str`, returning `datetime.now(timezone.utc).isoformat()` (aware, serialised with the explicit `+00:00` offset, never naive), computed on every call. The clock read is a module-level helper (`_utc_now()`) so tests can substitute it; constant `SERVER_TIMEZONE = "UTC"`.
- Router: `backend/app/routers/server_time.py` → `APIRouter(prefix="/api", tags=["server-time"])`, `@router.get("/time", response_model=ServerTimeResponse)`, the handler takes FastAPI's injected `response: Response` and sets `response.headers["Cache-Control"] = "no-store"` before returning `ServerTimeResponse(now=get_server_time(), timezone=SERVER_TIMEZONE)`. Header constant named in the router module (`CACHE_CONTROL_NO_STORE = "no-store"`).
- App factory: `backend/app/main.py` imports `server_time_router` and calls `app.include_router(server_time_router)` beside the existing three; the module docstring gains one clause naming BUG-01's registration.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no query parameters
- Response: 200, header `Cache-Control: no-store`, body `{"now": "2026-12-05T10:15:30.123456+00:00", "timezone": "UTC"}`
- Any other method on `/api/time`: 405 (FastAPI default)

## Technology Selection
- Current UTC time: chose the standard library `datetime.now(timezone.utc).isoformat()` over any date library, because the stdlib already yields an aware value with an explicit offset.
- Cache directive: chose FastAPI's injected `Response` header (an installed dependency) over a custom middleware or a CDN rule, because one route needs it and a middleware would widen the change to every endpoint.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema for `GET /api/time`
- [B] backend/app/services/server_time_service.py: per-request UTC time in ISO 8601 with explicit offset
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for offset, awareness and per-call freshness
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for status, body shape, the `Cache-Control` header and 405
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; docstring clause naming BUG-01
- [B] backend/tests/unit/test_main_unit.py: add a test that the app registers `/api/time`

No dependency changes, so no lockfile is touched. No project structure, run configuration, dependency or test-infrastructure change, so neither README.md nor docs/DEVELOPMENT.md needs an edit.

## Testing Strategy
- Unit tests: `server_time_service.get_server_time` (aware UTC with `+00:00` offset, parseable by `datetime.fromisoformat`, two calls with a substituted clock return different values, and a non-UTC clock value is still rendered in UTC); app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture: 200 with the `{now, timezone}` shape, `Cache-Control: no-store` present, two calls with the service clock substituted return different `now`, POST returns 405. No database is needed (the lifespan skips schema setup when DATABASE_URL is unset).
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the endpoint has no frontend consumer.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (POST is refused with 405), API-level, and the deployed-environment curl check for criterion 3.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header of a router |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | the criterion is satisfied by the existence and pass of that router test; no UI is involved |
| 3 | After deploy, two requests a second apart return different `now` values (human, deployed) | Integration | `test_get_time_two_calls_return_different_now`, `test_get_server_time_returns_fresh_value_per_call` | no UI exists for it; the automated tiers cover the per-request freshness and the header that stops the edge cache, and the deployed check itself is the human step in the Manual verification plan |

Unit ids also written: `test_get_server_time_returns_utc_with_explicit_offset`, `test_get_server_time_converts_non_utc_clock_to_utc`, `test_create_app_registers_server_time_route`. Integration also: `test_post_time_returns_405_method_not_allowed`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then they pass |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is human | Given the deployed environment, When GET /api/time is requested twice a second apart, Then the two now values differ |

## Manual verification plan
None of the three criteria is verifiable through the UI: `/api/time` has no frontend consumer. Each block gives the observable check instead.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the backend is running locally (`docker compose up` from the repository root, API on port 8010 as docker-compose.yml publishes it).
1. In a terminal, run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers → a line `cache-control: no-store` is present.
3. Read the body → JSON of the form `{"now":"2026-12-05T10:15:30.123456+00:00","timezone":"UTC"}`, where `now` ends in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. From the repository root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the change is merged and deployed; you know the deployed API host.
1. Run `curl -si https://<deployed-host>/api/time` → 200, and the headers include `cache-control: no-store` (a CDN header such as `age:` or `x-cache: HIT` must not be present).
2. Wait one second, then run `curl -s https://<deployed-host>/api/time` again → the `now` value differs from step 1's.
3. Repeat steps 1 and 2 once more → the two `now` values differ again; identical values mean the edge cache still serves the response and the item is not verified.
