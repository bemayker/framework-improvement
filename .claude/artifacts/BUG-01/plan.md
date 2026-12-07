# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). Its reproduction only runs on the deployed environment: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> Defect: On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): 1. `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` 2. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Plan Overview
Backend only. The defect is fixed by setting `Cache-Control: no-store` on every `GET /api/time` response, in the router.

**Assumption (recorded, not blocking): the endpoint itself must be recreated.** The current `main` tree (plan base `faa339f6`) has no `backend/app/routers/server_time.py` and `backend/app/main.py` registers only the version, notes and health routers: FEAT-1 is complete in the tracker but its code was removed by the sandbox reset, as the `feature_map.md` row for BUG-01 notes. A header cannot be added to an endpoint that does not exist, so this plan recreates the smallest FEAT-1 slice the fix needs, following FEAT-1's own contract (`GET /api/time` returns 200 with `now` as ISO 8601 UTC with an explicit offset, computed per request, and `timezone: "UTC"`, body defined by a Pydantic schema in `backend/app/schemas/`). It adds nothing FEAT-1 did not specify: no query parameters, no other time zones, no frontend.

Layering follows the existing version slice (`routers/version.py` to `services/version_service.py`, schema in `schemas/version.py`): router, thin service, schema, registration in `main.py`. The router declares a `Response` parameter and sets the header on it, so the `response_model` serialisation stays FastAPI's own (unlike `routers/health.py`, which returns a `JSONResponse` because it varies the status code; this endpoint does not).

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current time; every response carries `Cache-Control: no-store`.
- Router: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["server-time"])`, handler `get_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = "no-store"` and returns `ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")`. Module docstring names BUG-01 and FEAT-1, per the project's documentation convention.
- Service layer: `backend/app/services/server_time_service.py`, `get_server_time() -> datetime` returns `datetime.now(timezone.utc)` (timezone-aware, never naive), computed on every call.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` (the `isoformat()` of the aware UTC datetime, so the offset is the explicit `+00:00`) and `timezone: Literal["UTC"]`.
- Registration: `backend/app/main.py` imports `app.routers.server_time.router` and adds `app.include_router(server_time_router)` beside the existing three; the module docstring gains one clause naming the server time router. No other change to the factory, the CORS middleware or the lifespan.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no parameters.
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-07T12:04:52.123456+00:00", "timezone": "UTC"}
```

- Any other method on `/api/time`: 405 (FastAPI default), no custom handling.

## Technology Selection
- Current time (`server_time_service.py`): chose the standard library `datetime.now(timezone.utc)` over any time or date dependency, because the stdlib returns an aware UTC datetime and its `isoformat()` already emits the explicit `+00:00` offset.
- Cache directive: chose FastAPI's own `Response` parameter (an installed dependency) setting the `Cache-Control` header over a middleware or a new caching library, because one header on one route needs neither.
- Response schema: chose Pydantic `BaseModel` (installed) with `typing.Literal` (stdlib) over a hand-written validator.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning an aware UTC datetime per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router that sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware UTC, per-call freshness)
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for the header, the shape, the offset, freshness and 405
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation is ENABLED)

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring clause
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency is added or changed, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one route and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `get_server_time()` returns a timezone-aware datetime whose `utcoffset()` is zero, and two calls are computed independently (second is not earlier than the first, and they are distinct objects computed per call); `create_app()` registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP cycle through the session `client` fixture in `backend/tests/conftest.py` (no database needed): 200 with `Cache-Control: no-store`, body shape with a `+00:00` offset and `timezone == "UTC"`, two consecutive calls return different `now` values, `POST /api/time` returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No acceptance criterion involves navigation or interaction through the UI; the endpoint has no frontend consumer (testing_standards.md Section 6, fourth question asked per criterion).
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (a non-GET method), reading the response header and body with curl.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_no_store_cache_control` | verifying it needs no navigation or interaction: it is a response header on a router, read through the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_no_store_cache_control` | verifying it needs no navigation or interaction: the criterion is the existence of that router test itself |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_twice_returns_different_now_values`, `test_get_time_returns_200_with_utc_offset_and_timezone` | no UI is involved and no test tier reaches the deployed CDN; locally the test proves per-request freshness and the no-store directive, and the deployed check is the human step in the Manual verification plan (to_verify route) |

Supporting tests (named so the builder writes them, not tied to one criterion): `test_get_server_time_returns_utc_aware_datetime`, `test_get_server_time_is_computed_per_call`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running, When I GET /api/time, Then the response has header Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When I run the server time integration tests, Then the run passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the fix is deployed, When I GET /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
None of these criteria can be verified through the UI: `GET /api/time` has no frontend consumer. The observable checks are the response header and body, read with curl.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally (`docker compose up -d` at the repository root), backend published on port 8010.
1. Run `curl -s -D - -o /dev/null http://localhost:8010/api/time` in a terminal → the status line reads `HTTP/1.1 200 OK` and the headers include `cache-control: no-store`.
2. Run `curl -s http://localhost:8010/api/time` → the body is JSON like `{"now":"2026-12-07T12:04:52.123456+00:00","timezone":"UTC"}`, with `now` ending in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv` available).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` from the repository root → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_returns_no_store_cache_control` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the merged fix is deployed; you know the deployed host name.
1. Run `curl -s -D - https://<deployed-host>/api/time` → the response carries `cache-control: no-store` (the CDN may add its own headers; this one must be present).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ (the second is about one second later).
3. If the two values are identical, record the deployed response headers from step 1 (in particular any `age` or `x-cache: HIT` header) on the item; the item stays unverified.
