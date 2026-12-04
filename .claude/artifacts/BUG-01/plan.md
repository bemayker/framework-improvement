# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> Defect: On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected two different `now` values; actual identical. Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, backend/app/routers/server_time.py. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
<!-- First plan. No actionable tracker comments (decisions.md: 68 comments read, 0 actionable human comments). This section records the plan's assumptions instead. -->
- Comment (tracker): none actionable (68 comments, all framework PR-opened notes from earlier runs) → Addressed by: nothing to act on.
- Assumption (scope): FEAT-1's endpoint is absent from `main` (no `server_time` or `/api/time` anywhere under `backend/`, `frontend/src` or `e2e/`; map row notes the sandbox reset c5a6e64). A header on a route that does not exist cannot satisfy criterion 1, so this plan recreates the endpoint to FEAT-1's own acceptance criteria, read from the tracker (task 123k99ctzxk): 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema in `backend/app/schemas/`, router registered in `backend/app/main.py`. Nothing beyond FEAT-1's contract is added.
- Assumption (header scope): the `Cache-Control: no-store` directive is set on the `GET /api/time` route only, not as app-wide middleware. The defect and criterion 1 name this one endpoint; widening it to every route would change caching of `/api/version` and `/api/health` (BUG-06 owns the latter) and is gold plating.
- Assumption (criterion 3): it cannot be executed in CI or locally, since nothing caches locally. The automated proxy is the header test (the CDN honours `no-store`) plus a per-request freshness test; the deployed check stays a human step in the Manual verification plan and the UAT script.
- Scheduling: `backend/app/main.py` IS in this File Manifest (one `include_router` line plus its import). TEST-09 may also edit it, so the builds serialize per the map row.

## Plan Overview
Backend only. Recreate FEAT-1's `GET /api/time` in the project's layered shape (schema, service, router), register the router in the app factory, and make the route set `Cache-Control: no-store` on its response so a CDN in front of the API does not cache it. Tests: a unit test for the service's clock (aware UTC, computed per call), integration tests for the HTTP cycle (shape, offset, header, freshness, 405), and the app-factory unit test extended to assert the route is registered. No frontend, no database, no external API.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this item)

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; response carries `Cache-Control: no-store`.
- Service layer: `backend/app/services/server_time_service.py` exposes `get_current_utc_time() -> datetime`, returning `datetime.now(timezone.utc)` on every call (never cached at module level, so two calls differ). Module docstring names BUG-01/FEAT-1 per the project's documentation convention.
- Router: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["server-time"])`, mirrors `backend/app/routers/version.py`. The handler takes FastAPI's `Response` parameter and sets `response.headers["Cache-Control"] = "no-store"`, then returns `ServerTimeResponse(now=get_current_utc_time(), timezone="UTC")`. Use the injected `Response` (not a hand-built `JSONResponse`) so `response_model` serialisation still applies.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: str`. Pydantic serialises an aware UTC datetime as ISO 8601 with an explicit offset (`...Z` or `+00:00`); the tests accept either explicit form and reject a naive value.
- App factory: `backend/app/main.py` imports `router as server_time_router` and calls `app.include_router(server_time_router)` beside the existing three. Update the module docstring's list of registering features by one clause. No middleware change: CORS already allows `GET`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no query parameters
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-04T16:44:30.123456Z", "timezone": "UTC"}
```

- Other methods: 405 Method Not Allowed (FastAPI default).

## Technology Selection
- Current UTC time: chose the standard library's `datetime.now(timezone.utc)` over any time library; stdlib covers it completely.
- Cache directive: chose FastAPI's injected `Response` header on the one route over a new caching middleware or dependency (e.g. a cache-control package); a single header assignment covers the need and keeps the change scoped to the defect.
- Response schema: chose Pydantic `BaseModel` (already installed via FastAPI) over a bare dict, as FEAT-1's criteria require.
- No new dependency; `backend/pyproject.toml` and `backend/uv.lock` are untouched.

## File Manifest
<!-- Phase tags are the template's; no lockfile entry because no dependency changes. -->
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now: datetime`, `timezone: str`)
- [B] backend/app/services/server_time_service.py: `get_current_utc_time()` returning an aware UTC datetime per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store` on the response
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service clock
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for shape, offset, header, freshness and 405
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; one clause added to the module docstring
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is registered

No lockfile changes: no dependency is added or changed. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the item changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `get_current_utc_time()` returns a timezone-aware datetime whose offset is zero (happy path); two consecutive calls are not the same cached object and the second is not earlier than the first (edge: per-call computation); the result is never naive (error case: `tzinfo` is not None). App factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: real HTTP cycle through the session `client` fixture (no database needed): 200 with `now` and `timezone == "UTC"`; `now` parses as ISO 8601 with an explicit UTC offset (`Z` or `+00:00`, never naive); the `Cache-Control` header equals `no-store`; two requests return different `now` values (use the service-level monkeypatch of the clock to return two distinct instants, so the test is deterministic rather than relying on wall-clock resolution); `POST /api/time` returns 405.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No acceptance criterion involves navigation or interaction through a UI; the endpoint has no frontend consumer in this item.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus an edge case (POST returns 405, so the header question does not arise there), as Gherkin over HTTP responses.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_cache_control_no_store` | the criterion is the existence of that router test itself; no UI is involved |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_now_differs_between_requests`, `test_get_time_returns_cache_control_no_store` | the deployed CDN is not reachable from CI or a local browser; the automated proxy is the header plus per-request freshness, and the deployed check itself is the human step in the Manual verification plan |

Supporting tests (FEAT-1 contract, recreated): `test_get_time_returns_200_with_utc_now_and_timezone`, `test_get_time_now_has_explicit_utc_offset`, `test_post_time_returns_405_method_not_allowed`, `test_get_current_utc_time_returns_aware_utc_datetime`, `test_get_current_utc_time_is_computed_per_call`, `test_get_current_utc_time_is_never_naive`, `test_create_app_registers_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header on the response | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the header test passes |
| 3 | After deploy, the reproduction returns two different values | covered at Integration (proxy), see Criterion coverage; deployed check is manual | Given the fix is deployed behind the CDN, When GET /api/time is requested twice one second apart, Then the two now values differ |

## Manual verification plan
<!-- No UI in this item: every check reads an HTTP response or a test run. -->
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Not verifiable through the UI (a response header); the observable check is the header on a local request.
Prerequisites: the stack is running locally (`docker compose up -d` from the repo root), backend on port 8010.
1. In a terminal, run `curl -s -i http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-04T16:44:30.123456Z","timezone":"UTC"}`.
2. Check the `now` value → it ends in `Z` or `+00:00` (explicit UTC offset), never a bare timestamp.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → it contains `test_get_time_returns_cache_control_no_store`, asserting `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Not verifiable through the UI or locally (nothing caches locally); the observable check is two responses from the deployed host.
Prerequisites: the fix is merged and deployed; you know the deployed API host (the value for `<deployed-host>` from the deployment record).
1. Run `curl -s -i https://<deployed-host>/api/time` → 200, header `cache-control: no-store` present (the CDN may add its own headers; a cache-status header, if present, should not report a hit).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ by roughly one second.
3. Repeat step 2 once more → again two different `now` values (rules out a lucky cache expiry).
