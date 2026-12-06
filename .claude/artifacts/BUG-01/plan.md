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
- Comment (tracker): all comments on the item were read, newest first, to exhaustion: the main session's newest 50 plus three further pages read by this planner (25, 5, then 0 returned; oldest comment id 1200230000070809, 2026-10-02). Every one is a `mayker-dev:` bot "PR opened for BUG-01" notice; there is no human (stakeholder) comment on the item → Addressed by: nothing to override; the item description is the sole source of scope.
- Comment (tracker, bot, 2026-11-05): "a HEAD request gets 405 from this route" and "use curl -si, a GET" → Addressed by: the Manual verification plan's deployed check uses `curl -si` with GET only; the route stays GET-only (no HEAD support added, which would be scope beyond the criteria).
- Comment (tracker, bot, repeated since 2026-10-27): "The PR also restores FEAT-1's /api/time code, which a sandbox reset removed from main" → Addressed by: verified against the code at plan base c57b258a, not assumed. `backend/app/main.py` registers only the version, notes and health routers, and no file under `backend/app/` or `backend/tests/` mentions `server_time` or `/api/time`. `GET /api/time` therefore does not exist on main, so this plan recreates FEAT-1's slice (schema, service, router, registration) with the `Cache-Control: no-store` fix built in. Assumption recorded: FEAT-1's own acceptance criteria (body `{"now": ISO 8601 UTC with explicit offset, "timezone": "UTC"}`, `now` computed per request, Pydantic schema in `backend/app/schemas/`, tests on shape, offset and freshness) define the endpoint contract this plan restores, since a header fix on a route that does not exist would satisfy no criterion.
- Merged since the last plan: n/a (no `[merged-since]` lines in the dispatch; the plan base c57b258a is current main).

## Plan Overview
Backend only. Recreate `GET /api/time` (absent from main after the sandbox reset) in the project's router to service to schema layering, following the TEST-05 version slice, and make every response from it carry `Cache-Control: no-store` so the CDN in front of the deployed API stops caching it. Register the router in `backend/app/main.py`. Unit tests on the service and the app factory, integration tests on the full HTTP cycle including the header. No frontend, no database, no new dependency. The deployed reproduction (criterion 3) is a human check after deploy, so the item ends at `to_verify`.

**This plan touches `backend/app/main.py`** (one import and one `app.include_router(server_time_router)` line) and `backend/tests/unit/test_main_unit.py` (one route-registration test). TEST-09 is planned concurrently and plausibly edits the same two files: serialize the builds.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time and sets `Cache-Control: no-store` on the response.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["server-time"])`, one `@router.get("/time", response_model=ServerTimeResponse)` handler that takes FastAPI's injected `response: Response` parameter, sets `response.headers["Cache-Control"] = "no-store"`, and returns `ServerTimeResponse(now=server_time_service.get_current_time())`. The header lives on the route, not a global middleware, because only this route's payload changes per request and the criteria name only this route.
- Service layer (`backend/app/services/server_time_service.py`): `get_current_time() -> datetime` returns `datetime.now(timezone.utc)`, a timezone-aware UTC instant computed on every call (never cached at module level).
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: Literal["UTC"] = "UTC"`; a `field_serializer("now")` returning `now.isoformat()` so the wire value carries the explicit `+00:00` offset; a validator rejecting a naive datetime (no tzinfo) with a `ValueError`.
- Registration (`backend/app/main.py`): import `router as server_time_router` from `app.routers.server_time`, add `app.include_router(server_time_router)` after the existing three, and add TEST-05-style mention of the server time router to the module docstring. No other change to the factory, CORS or lifespan.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters
- Response: 200, headers include `Cache-Control: no-store`, body:

```json
{"now": "2026-12-06T07:03:45.123456+00:00", "timezone": "UTC"}
```

- Other methods (POST, HEAD, ...): 405 Method Not Allowed (FastAPI default; unchanged).

## Technology Selection
- Cache directive: chose FastAPI's injected `Response` parameter (an installed dependency) setting one header on the route over a custom ASGI middleware or a new caching library, because a single route needs a single static header and the framework already provides the mechanism.
- Current time: chose the standard library's `datetime.now(timezone.utc)` over any time library (none installed or needed).
- Offset serialisation: chose Pydantic's `field_serializer` with `datetime.isoformat()` (installed dependency plus stdlib) over hand-built string formatting, because `isoformat()` on an aware UTC datetime already yields the explicit `+00:00` offset.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (aware `now` serialised with explicit offset, `timezone` literal "UTC")
- [B] backend/app/services/server_time_service.py: `get_current_time()` returning a fresh timezone-aware UTC datetime per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router setting `Cache-Control: no-store` on every response
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware UTC, fresh per call) and the schema (offset serialisation, naive datetime rejected)
- [B] backend/tests/integration/test_server_time_integration.py: integration tests over the HTTP cycle: 200 shape, `Cache-Control: no-store` header, per-request freshness, 405 on POST
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios, one per acceptance criterion plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature writes

### Modified files
- [B] backend/app/main.py: import and register the server time router (one import, one `include_router` line, docstring mention). Yes, BUG-01 touches this file.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`
No dependency changes, so no lockfile is listed. `README.md` and `docs/DEVELOPMENT.md` need no edit: the change adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure. No E2E spec is listed: no criterion involves UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: service returns an aware UTC datetime and a fresh value per call (clock patched to two distinct instants); schema serialises `now` with `+00:00` and rejects a naive datetime; app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: real HTTP request/response cycle through the shared `client` fixture: 200 with the contract body, `Cache-Control: no-store` on the response, two requests return different `now` (service clock monkeypatched to two distinct instants so the assertion is deterministic), POST returns 405. No database is needed.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. The feature has no UI surface; every criterion is verified without navigation or interaction (testing_standards.md Section 6, fourth question asked per criterion). E2E Tests is ENABLED but no spec is planned.
  - Directory: e2e/tests/
  - File: none (would be BUG-01_server_time_edge_cache.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus an edge case (POST is not cached nor allowed: 405), and the manual script whose criterion 3 steps are the deployed curl check.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP response |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of the router-level header assertion itself |
| 3 | After deploy, the reproduction returns two different values (human, deployed environment) | Integration | `test_get_time_returns_different_now_per_request`, `test_get_current_time_returns_fresh_value_per_call` | verifying it needs no UI: the edge cache exists only on the deployed environment, so locally the per-request freshness is asserted at integration level and the deployed check is the human step in the Manual verification plan (reproduction class deployed-only) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When I send GET /api/time, Then the response status is 200 And the Cache-Control header is no-store |
| 2 | A test asserts the header on the response | covered at Integration, see Criterion coverage | Given the backend test suite, When I run test_server_time_integration.py, Then the run passes including the Cache-Control header test |
| 3 | After deploy, two requests a second apart return different `now` | covered at Integration locally, human check on deployed, see Criterion coverage | Given BUG-01 is deployed, When I GET /api/time twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion has no UI; the observable check is the response header.
Prerequisites: the backend runs locally on port 8000 from this branch (`uv run --directory backend uvicorn app.main:app --port 8000`); no database is needed for this endpoint.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK`, the headers include `cache-control: no-store`, and the body has the shape `{"now":"2026-12-06T07:03:45.123456+00:00","timezone":"UTC"}` (a real current time ending in `+00:00`).
2. Run `curl -si -X POST http://localhost:8000/api/time` → `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
This criterion has no UI; the observable check is the test run.
Prerequisites: a checkout of this branch with backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` on a GET to `/api/time`.

### Criterion 3: After deploy, the reproduction returns two different values
This criterion has no UI and cannot be verified locally (no edge cache); it is a human check on the deployed environment after merge. `docs/DEVELOPMENT.md` → Test environments has no row yet, so the tester supplies the deployed host.
Prerequisites: the merged change is deployed behind the CDN; the tester knows the deployed host (written `<deployed-host>` below).
1. Run `curl -si https://<deployed-host>/api/time` (a GET; a HEAD returns 405 from this route) → status 200 and the headers include `cache-control: no-store`; note the `now` value.
2. Wait one second, then run the same command again → status 200 and a `now` value later than, and different from, the one noted in step 1.
3. If both `now` values are identical, the fix is not effective on the deployed environment: leave the item in verification and report the two responses' headers (in particular any `age` or CDN cache-status header).
