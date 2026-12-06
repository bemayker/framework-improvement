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
- Tracker comments: all 29 comments on the item were read (newest 50 window by the deliver session, then two older pages by this planner from cursor 1793984271666 / 1200230000132362 down to the oldest, 2026-10-02); every one is a framework `mayker-dev: PR opened for BUG-01 ...` notice and none has threaded replies. Zero actionable human comments, so none is carried as a `Comment (tracker)` line.
- Assumption (code absent from main, verified against the tree at d993ef4e): `backend/app/routers/server_time.py`, its schema, service and tests do not exist on main, and `backend/app/main.py` registers only the version, notes and health routers, although FEAT-1 is complete in the tracker (the sandbox reset d993ef4e removed the code a previous BUG-01 build, bee4040a, had restored). The fix cannot add a header to a route that does not exist, so this plan restores FEAT-1's `GET /api/time` exactly to FEAT-1's own acceptance criteria (200 with `now` as ISO 8601 UTC with explicit `+00:00` offset and `timezone: "UTC"`, Pydantic schema in `backend/app/schemas/`, computed per request) and adds the `Cache-Control: no-store` header. Nothing beyond FEAT-1's contract plus the header is added (no other headers, no middleware-wide cache policy).
- Assumption (criterion 3): the deployed edge cache cannot be exercised in CI or locally, so criterion 3 is covered locally by an integration test of per-request freshness plus the header test, and its real verification is the human step in `## Manual verification plan`; the item then moves to `to_verify` after merge, as the item description says.
- Merged since the last plan: n/a (fresh plan, branched from current main d993ef4e; no prior plan.md on this branch).

## Plan Overview
Backend-only fix. Restore the FEAT-1 server-time slice (router, schema, service) that is missing from main, register its router in `backend/app/main.py`, and set `Cache-Control: no-store` on the `GET /api/time` response inside the route handler, so the CDN in front of the API no longer caches it. Layering follows the existing version slice: `routers/server_time.py` (HTTP, sets the header) calls `services/server_time_service.py` (returns an aware UTC `datetime`) and returns `schemas/server_time.py`'s `ServerTimeResponse`. No database, no frontend, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; the handler takes FastAPI's `Response` and sets `response.headers["Cache-Control"] = "no-store"` before returning the body. Router `APIRouter(prefix="/api", tags=["time"])`, same shape as `backend/app/routers/version.py`.
- Registration: `backend/app/main.py` imports `router as server_time_router` from `app.routers.server_time` and adds `app.include_router(server_time_router)` after the existing three `include_router` calls; the module docstring gains one line naming FEAT-1/BUG-01. No other change to `create_app()` or the CORS middleware.
- Service layer: `get_current_server_time() -> datetime` returning `datetime.now(timezone.utc)`, computed on every call (no module-level caching).
- Schema: `ServerTimeResponse(BaseModel)` with `now: datetime` (validator rejects a naive datetime) and `timezone: Literal["UTC"] = "UTC"`; `now` serialised with `isoformat()` so it reads `+00:00`, never naive.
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
{"now": "2026-12-06T01:02:03.456789+00:00", "timezone": "UTC"}
```

- A non-GET method (e.g. POST) returns 405 from FastAPI's routing; no other error case is reachable.

## Technology Selection
- `GET /api/time` response header: chose setting `Cache-Control` on FastAPI's injected `Response` object (already installed) over a custom middleware or a new caching dependency, because one header on one route is a single line and a middleware would widen the change to every route, which the criteria do not ask for.
- Current-time computation: chose the standard library's `datetime.now(timezone.utc)` over any time library; the stdlib covers an aware UTC timestamp completely.
- Response schema: chose Pydantic (already installed via FastAPI) `BaseModel` with `field_serializer` over a hand-built dict, as FEAT-1's criteria require a Pydantic schema.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` router (FEAT-1 restored) that sets `Cache-Control: no-store` on the response
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema, aware-UTC `now` serialised with `+00:00`, `timezone` literal `UTC`
- [B] backend/app/services/server_time_service.py: `get_current_server_time()` returning `datetime.now(timezone.utc)` per call
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service and the schema (aware UTC, offset serialisation, naive rejected)
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for `GET /api/time` (200 shape, `Cache-Control: no-store`, per-request freshness, 405 on POST)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios per criterion (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; one docstring line
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route` asserting `/api/time` is registered
No dependency is added, so no lockfile changes. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the fix changes no project structure, run configuration, dependency or test infrastructure, and neither file lists API endpoints.
No E2E spec: no criterion requires navigation or interaction through a UI (the endpoint has no frontend consumer).

## Testing Strategy
- Unit tests: service returns an aware UTC datetime; two calls differ / are non-decreasing; schema serialises `now` with `+00:00`; schema rejects a naive datetime; app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through `TestClient` (the session `client` fixture in backend/tests/conftest.py, no database needed): 200 with the contract shape, `Cache-Control` header equals `no-store`, two requests return different `now` values, POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No acceptance criterion involves navigation or interaction through the UI; `GET /api/time` has no frontend consumer, and an E2E test that calls the API directly is a router integration test (`testing_standards.md` Section 5).
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (POST returns 405), API-level and deployed-environment steps.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header of a router, read over the real HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: the criterion is the existence of a router-level header assertion, which the integration test is |
| 3 | After deploy, the reproduction returns two different values (human on the deployed environment) | Integration | `test_get_time_now_differs_between_requests`, `test_get_time_sets_cache_control_no_store` | no UI exists for the endpoint and the edge cache exists only on the deployed environment; locally the freshness and the no-store directive are what CI can check, and the deployed check is the human step in the Manual verification plan |

Supporting tests the builder also writes (FEAT-1 restoration, not criterion rows): `test_get_current_server_time_returns_aware_utc_datetime`, `test_get_current_server_time_is_computed_per_call`, `test_server_time_response_serialises_now_with_explicit_offset`, `test_server_time_response_rejects_naive_datetime`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client sends GET /api/time, Then the response has header Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the header assertion passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the fix is deployed behind the CDN, When two GET /api/time requests are sent a second apart, Then the two now values differ |

## Manual verification plan
None of the criteria is verifiable through the UI: `GET /api/time` has no frontend consumer. The checks below are observable through a terminal.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: backend running locally, e.g. `uv run --directory backend uvicorn app.main:app --port 8000` (no database needed for this route).
1. In a terminal, run `curl -si http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers of that same output → a header line `cache-control: no-store` is present.
3. Read the body at the end of the output → JSON like `{"now":"2026-12-06T01:02:03.456789+00:00","timezone":"UTC"}`, with `now` ending in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: repository checked out on the feature branch, uv installed.
1. From the repository root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → a test named `test_get_time_sets_cache_control_no_store` asserts the response header `Cache-Control` equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the merged fix deployed to the deployed environment behind its CDN; you know the deployed host name.
1. Run `curl -si https://<deployed-host>/api/time` (a GET; do not use `curl -I`, which sends HEAD and gets 405 from this route) → status 200 and a `cache-control: no-store` header line.
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ (the second is about one second later).
3. Optionally read any CDN cache-status header in step 1's output (e.g. `cf-cache-status` or `x-cache`) → it does not report a cache HIT.
