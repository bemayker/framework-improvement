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
- Comment (tracker): none from a human. All 64 comments on the item (the newest 50 read by the dispatching session, the remaining 14 older ones read by this planner, last page shorter than 25) are framework "mayker-dev: PR opened" notes from earlier runs → Addressed by: nothing to act on; no human comment overrides the description.
- Assumption (dependency state): FEAT-1 is `complete` in the tracker, but `backend/app/routers/server_time.py` is absent from `main` (last removed by the sandbox reset 9a97c8d1; the map row says the same). Criterion 1 cannot be met on a route that does not exist, so this plan recreates the FEAT-1 slice (schema, service, router, registration in `main.py`) to FEAT-1's own acceptance criteria: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema in `backend/app/schemas/`. This is a recorded scope change, not gold plating: it is the minimum the bug fix needs to exist on.
- Merged since the last plan: n/a (fresh plan, branched from current main 1c058b8b).

## Plan Overview
Backend only. Recreate the `GET /api/time` slice FEAT-1 defined, following the existing version slice's layering (router, service, schema), and set `Cache-Control: no-store` on its response in the router so no edge cache can serve a stale `now`. Register the router in `backend/app/main.py`. Tests: unit tests for the service and schema, integration tests for the HTTP cycle including the header, and a route-registration unit test. Criterion 3 is a human check on the deployed environment, documented in the UAT script.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; this item has no UI)

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; every response (the only status it returns is 200) carries `Cache-Control: no-store`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["time"])`; handler `get_server_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = CACHE_CONTROL_NO_STORE` (module constant `"no-store"`) and returns `ServerTimeResponse(now=get_current_utc_time(), timezone="UTC")`. Module docstring per project standards: `"""Router for GET /api/time (FEAT-1, BUG-01)."""`.
- Service layer (`backend/app/services/server_time_service.py`): `get_current_utc_time() -> datetime` returns `datetime.now(timezone.utc)`, called once per request, never cached at module level.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (pydantic, rejects a naive datetime) and `timezone: Literal["UTC"]`. Pydantic serialises an aware UTC datetime as ISO 8601 with `Z`; that is an explicit offset, which satisfies FEAT-1's "explicit offset, never naive".
- Registration: `backend/app/main.py` imports `server_time_router` and adds `app.include_router(server_time_router)`; the module docstring's list of registering features gains FEAT-1/BUG-01.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no parameters
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-11-30T14:47:41.123456Z", "timezone": "UTC"}
```

- Any other method (e.g. POST): 405 from FastAPI, no handler code.

## Technology Selection
- Current time: chose the standard library `datetime.now(timezone.utc)` over any time library, because the stdlib returns an aware UTC datetime directly.
- Cache directive: chose FastAPI's injected `Response` header (installed dependency) over a custom middleware or a CDN-side rule, because one route needs one header and a middleware would widen the change to every route.
- Aware-datetime validation: chose pydantic's `AwareDatetime` (installed dependency) over a hand-written validator, because it already rejects naive datetimes.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` schema (aware `now`, literal `timezone`)
- [B] backend/app/services/server_time_service.py: `get_current_utc_time()` per-request UTC clock
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service and schema
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for `/api/time`, including the header
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script, including the deployed check for criterion 3
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring names it
- [B] backend/tests/unit/test_main_unit.py: assert `/api/time` is registered

No dependency changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` change: neither lists endpoints, and this item changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `get_current_utc_time` (aware UTC datetime returned; a fresh value per call, clock monkeypatched), `ServerTimeResponse` (serialises `now` with an explicit offset; rejects a naive datetime), and route registration in `create_app()`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through `TestClient` (the session `client` fixture in conftest.py; no database needed): 200 with the contract shape, `Cache-Control: no-store` present, two requests with the service clock monkeypatched to two instants return two different `now` values, POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the item has no frontend.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus an edge case (POST is rejected); criterion 3's scenario is tagged as a deployed-environment manual check.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_server_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header on a router, read over HTTP |
| 2 | A test asserts the header on the response | Integration | `test_get_server_time_sets_cache_control_no_store` | the criterion is the existence of the router-level test itself; no UI is involved |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_server_time_returns_fresh_now_per_request`, `test_get_server_time_sets_cache_control_no_store` | the deployed CDN cannot run in CI; locally the per-request freshness and the no-store directive that stops the CDN caching are what the code controls, and the deployed result is the human check in the Manual verification plan |

Supporting tests (FEAT-1 slice restored by this item, not criteria of BUG-01): `test_get_server_time_returns_200_with_utc_now_and_timezone`, `test_post_server_time_returns_405_method_not_allowed`, `test_get_current_utc_time_returns_aware_utc_datetime`, `test_get_current_utc_time_reads_clock_on_every_call`, `test_server_time_response_serialises_now_with_explicit_offset`, `test_server_time_response_rejects_naive_datetime`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server time integration tests run, Then the header test passes |
| 3 | Deployed reproduction returns two different values | covered at Integration locally; deployed check is manual | Given the deployed environment, When GET /api/time is requested twice a second apart, Then the two now values differ |

## Manual verification plan
This item has no UI; every criterion is verified over HTTP or through the test run.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the backend stack is running locally (`docker compose up -d` at the repo root), backend reachable on host port 8010.
1. In a terminal, run `curl -si http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`.
2. Read the response headers → a line `cache-control: no-store` is present.
3. Read the body → JSON of the form `{"now":"2026-...Z","timezone":"UTC"}`, with `now` ending in `Z` (an explicit UTC offset).

### Criterion 2: A test asserts the header on the response
Prerequisites: `uv` installed; run from the repo root.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the summary line reports no failed or errored test, and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_server_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Cannot be verified locally: there is no edge cache in the local stack. This is a human check on the deployed environment after merge (the item moves to verification).
Prerequisites: the merge has been deployed; you know the deployed host name.
1. Run `curl -si https://<deployed-host>/api/time` → 200, header `cache-control: no-store` present (if a CDN adds its own cache header such as `x-cache`, it should read as a miss or pass, not a hit).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ by roughly one second.
3. If the two `now` values are identical, the criterion fails: record the response headers of both calls in the verification note.
