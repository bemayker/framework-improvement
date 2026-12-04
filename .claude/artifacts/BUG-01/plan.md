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
- Comment (tracker): 66 comments read across 3 pages, all framework PR notices from earlier runs → not acted on because none states a requirement, correction or amendment to this item.
- Merged since the last plan: n/a (fresh plan on plan base 1b2117a2, no earlier plan on this branch).
- Assumption (scope change): the endpoint this bug fixes does not exist on main. `backend/app/routers/server_time.py` is absent, `backend/app/main.py` registers only the version, notes and health routers, and no file under `backend/app` or `backend/tests` mentions `server_time` or `/api/time` (FEAT-1 is `complete` in the tracker, but its code was removed by a sandbox reset). Criterion 1 cannot be met on a route that does not exist, so this plan recreates the minimal FEAT-1 slice (schema, service, router, registration) to FEAT-1's own contract (`{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, Pydantic schema in `backend/app/schemas/`) and adds the `Cache-Control: no-store` header on it. Nothing beyond FEAT-1's contract plus the header is built.
- Assumption: `now` is serialised with `datetime.isoformat()` on an aware UTC datetime, which yields an explicit `+00:00` offset (FEAT-1 says "explicit offset, never naive"); the schema field is therefore a `str`, not a Pydantic `datetime`, whose serialiser emits `Z`.

## Plan Overview
Backend only. Recreate `GET /api/time` following the version slice's layering (router, service, schema) and register it in the app factory, with the route setting `Cache-Control: no-store` on every response so no shared cache (the deployed CDN) may store it. Reproduction class: deployed-only (environment-dependent). The defect needs an edge cache that does not exist locally, so the local proof is the header on the response plus per-request freshness; criterion 3 is a human check on the deployed environment after merge (the item carries the `mayker:to-verify` tag).

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time and sets `Cache-Control: no-store` on the response.
- Service layer: `backend/app/services/server_time_service.py` exposes `current_utc_time() -> datetime`, returning `datetime.now(timezone.utc)` (always timezone-aware). The router calls it through the module (`server_time_service.current_utc_time()`) so a test can substitute the clock.
- Router: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["time"])`, handler takes FastAPI's `Response` parameter and sets `response.headers["Cache-Control"] = "no-store"`, returns `ServerTimeResponse(now=current.isoformat(), timezone="UTC")`.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: str`.
- Registration: `backend/app/main.py` imports the router and adds `app.include_router(server_time_router)` after the existing three; the module docstring gains one line naming BUG-01's registration.
- Repository layer: none, no data access.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no query parameters
- Response: 200, header `Cache-Control: no-store`, body `{"now": "2026-12-04T09:30:00.123456+00:00", "timezone": "UTC"}`

## Technology Selection
- Cache directive: chose FastAPI's own `Response` parameter in the handler (installed dependency) over a new caching middleware or a third-party cache-header package, because one header on one route is a single assignment.
- Current UTC time: chose the standard library's `datetime.now(timezone.utc)` and `isoformat()` over any date library, because the standard library produces an aware UTC value with an explicit offset.
- Response schema: chose Pydantic `BaseModel` (installed with FastAPI) over a bare dict, as FEAT-1 requires a schema in `backend/app/schemas/`.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (now, timezone)
- [B] backend/app/services/server_time_service.py: `current_utc_time()` returning an aware UTC datetime
- [B] backend/app/routers/server_time.py: `GET /api/time` router setting `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `current_utc_time()`
- [B] backend/tests/integration/test_server_time_integration.py: router tests asserting status, body shape, UTC offset, per-request freshness and the `Cache-Control: no-store` header
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios per criterion (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and register the server time router; one docstring line naming BUG-01
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency changes, so no lockfile is touched. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the feature adds one route and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `current_utc_time()` returns a timezone-aware value whose offset is zero, and two calls are each computed fresh; the app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP cycle on `GET /api/time` through the session `client` fixture: 200 with `now` and `timezone`, `now` parses with `datetime.fromisoformat` and has `utcoffset() == timedelta(0)`, `Cache-Control` equals `no-store`, two requests with the service clock monkeypatched to two different instants return two different `now` values, and `POST /api/time` returns 405. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI (backend-only header), so no spec is written.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (a repeated request still carries the header).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_create_app_registers_server_time_route` | verifying it needs no navigation or interaction: it is a response header on a router |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | the criterion is the existence of the router-level test itself, no UI involved |
| 3 | After deploy, two requests a second apart return two different `now` values | Integration | `test_get_time_computes_now_per_request`, `test_get_time_returns_200_with_utc_now_and_timezone` | no UI is involved; locally the integration tier proves per-request computation and the header, and the deployed edge-cache check is the human step in the Manual verification plan |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests GET /api/time, Then the response header Cache-Control is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server time integration tests run, Then the header assertion passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed part is manual | Given the deployed environment, When GET /api/time is requested twice a second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally (`docker compose up -d` from the repo root), backend on host port 8010. This criterion has no UI; the observable check is the response header.
1. In a terminal, run `curl -si http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-04T09:30:00.123456+00:00","timezone":"UTC"}`.
2. Run the same command a second time → the `cache-control: no-store` header is present again and the `now` value ends in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` → it asserts the response's `Cache-Control` header equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the fix is merged and deployed behind the CDN; you know the deployed host name. This cannot be seen locally, because nothing caches locally.
1. Run `curl -s https://{deployed-host}/api/time; sleep 1; curl -s https://{deployed-host}/api/time` → two JSON bodies whose `now` values differ (the second is about one second later).
2. Run `curl -si https://{deployed-host}/api/time` → the response carries `cache-control: no-store`, and no CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) appears.

## Scope changes

- 2026-12-04 Recreated the FEAT-1 slice that a sandbox reset removed from main: backend/app/schemas/server_time.py, backend/app/services/server_time_service.py, backend/app/routers/server_time.py and its registration in backend/app/main.py, to FEAT-1's contract plus `Cache-Control: no-store`, because criterion 1 cannot be met on a route that does not exist. Reason: the plan's Re-Plan Feedback records the endpoint as absent from main; nothing beyond FEAT-1's contract and the header was built.
