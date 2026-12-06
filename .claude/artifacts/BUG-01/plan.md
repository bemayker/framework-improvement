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
- Comment (tracker): none actionable. 78 comments read across 4 pages (25, 25, 25, 3), every one with reply_count 0; all 78 are `mayker-dev:` framework notes (PR-opened notices from earlier runs, one re-verify notice for run fix-20261003T140017Z), no human comment. → Addressed by: nothing to act on. One fact carried over from those notes into the Manual verification plan: the deployed check uses a GET (`curl -si`), because this route answers HEAD with 405.
- Assumption (recorded, not blocking): FEAT-1 is complete in the tracker but its code is absent from `main` at plan base eb9841ae (no `backend/app/routers/server_time.py`, no `/api/time` route in `backend/app/main.py`; the map row says so too, after the sandbox reset). This plan therefore recreates the FEAT-1 slice (router, schema, service, registration) to FEAT-1's own contract (`{"now": ..., "timezone": "UTC"}`, `now` per request, aware UTC, Pydantic schema in `backend/app/schemas/`) and adds the `Cache-Control: no-store` fix on top. Without the route there is nothing for criterion 1 to hold on.
- Assumption (recorded, not blocking): FEAT-1 asks for "ISO 8601 UTC with explicit offset". Pydantic v2 serialises an aware UTC datetime with a `Z` suffix; this plan serialises `now` with `datetime.isoformat()`, giving `+00:00`, the literal explicit offset, so both readings of FEAT-1 hold.
- Assumption (recorded, not blocking): no deployed host is named in `docs/DEVELOPMENT.md` → Test environments (the table has no row), so criterion 3's steps use `<deployed-host>` as the ticket does; the human verifier substitutes it.

## Plan Overview
Backend only. Recreate the `GET /api/time` slice in the project's Router to Service to Schema layering (the same shape as the version slice: `routers/version.py`, `services/version_service.py`, `schemas/version.py`), register it in `create_app()`, and set `Cache-Control: no-store` on every `GET /api/time` response at the router, which is what stops the CDN caching it. No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, router `backend/app/routers/server_time.py` (`APIRouter(prefix="/api", tags=["time"])`), returns `ServerTimeResponse` with status 200 and the response header `Cache-Control: no-store`. The handler takes FastAPI's injected `Response` parameter and sets `response.headers["Cache-Control"] = "no-store"`, so the header rides on the model response FastAPI builds. Only GET is declared (POST and HEAD answer 405, as the other routes do).
- Service layer: `backend/app/services/server_time_service.py`, `get_current_server_time() -> datetime` returning `datetime.now(timezone.utc)`, evaluated on every call (never at import, never cached), so `now` is per request. Module docstring names FEAT-1 and BUG-01 and the why.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: Literal["UTC"] = "UTC"`. A `field_validator("now")` rejects a naive datetime (ValueError), and a `field_serializer("now")` returns `value.isoformat()` so the body carries `+00:00`.
- Registration: `backend/app/main.py` imports `router as server_time_router` from `app.routers.server_time` and calls `app.include_router(server_time_router)` after the existing three; one sentence added to the module docstring naming the server-time router (FEAT-1, restored by BUG-01). No other change to `main.py` (CORS, lifespan untouched).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, `Content-Type: application/json`, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-06T10:15:30.123456+00:00", "timezone": "UTC"}
```

- Errors: POST or HEAD on `/api/time` answer 405 (no handler declared for them).

## Technology Selection
- Cache-Control header: chose setting the header on FastAPI's injected `Response` parameter in the one router over a new caching middleware or a dependency such as `fastapi-cache`, because the defect is one route's missing directive and the framework's own response object covers it in one line.
- Current UTC time: chose the standard library's `datetime.now(timezone.utc)` over `pendulum`, `arrow` or any time dependency, because the stdlib returns an aware UTC datetime directly.
- Response schema: chose Pydantic (already installed with FastAPI) with `Literal["UTC"]` and a `field_serializer` over a hand-built dict or a custom JSON encoder, because FEAT-1 requires a schema in `backend/app/schemas/` and Pydantic's serializer hook gives the explicit `+00:00` offset without extra code.
- Server-time router, service and schema modules: no stdlib call, native platform feature or installed dependency provides an application route, so they are built here, mirroring the version slice.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` (`now: datetime` aware-only with `+00:00` serialisation, `timezone: Literal["UTC"]`).
- [B] backend/app/services/server_time_service.py: `get_current_server_time()` returning `datetime.now(timezone.utc)` per call.
- [B] backend/app/routers/server_time.py: `GET /api/time` router that sets `Cache-Control: no-store` on the response.
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service and the schema (aware UTC, offset zero, naive rejected, `+00:00` serialisation).
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for the header, the body shape, per-request freshness and the 405.
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan below.
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import and register the server-time router after the existing three; one docstring sentence naming it.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is a custom route.

No dependency changes, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is touched. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the change adds one route and changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs navigation or interaction through a UI.

## Testing Strategy
- Unit tests: service and schema behaviour, no HTTP and no database.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_service_unit.py`; plus one test added to `test_main_unit.py`)
  - `test_get_current_server_time_returns_aware_utc_datetime` (happy path: tzinfo set, utcoffset zero)
  - `test_get_current_server_time_is_evaluated_per_call` (edge: two calls with a patched clock return the two clock values, proving no import-time or cached value)
  - `test_server_time_response_serialises_now_with_explicit_offset` (edge: `model_dump(mode="json")["now"]` ends with `+00:00`, `timezone` is `UTC`)
  - `test_server_time_response_rejects_naive_datetime` (error: a naive datetime raises `ValidationError`)
  - `test_create_app_registers_time_route` (in test_main_unit.py)
- Integration tests: full request and response cycle through `create_app()` with the shared `client` fixture (`backend/tests/conftest.py`), no database needed by the route.
  - Directory: backend/tests/integration/
  - File: test_server_time_integration.py
  - `test_get_time_returns_cache_control_no_store` (200 and `response.headers["cache-control"] == "no-store"`)
  - `test_get_time_returns_200_with_utc_now_and_timezone` (body keys exactly `now` and `timezone`, `timezone == "UTC"`, `now` parses with `datetime.fromisoformat` to an aware value with utcoffset zero)
  - `test_get_time_returns_different_now_per_request` (monkeypatch the service clock to two distinct fixed instants, two GETs, the two bodies carry the two instants, and both responses carry `no-store`)
  - `test_post_time_returns_405_method_not_allowed` (error case)
- E2E tests: no spec. No criterion involves navigation or interaction through the UI (the endpoint has no frontend consumer); see Criterion coverage.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one Gherkin scenario per criterion plus an edge case (POST answers 405), and the manual script from the Manual verification plan.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header set by a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of a router-level test asserting the header, satisfied by that test passing |
| 3 | After deploy, the reproduction returns two different values (human, deployed environment) | Integration | `test_get_time_returns_different_now_per_request`, `test_get_current_server_time_is_evaluated_per_call` | verifying it needs no UI: the automated proxy is per-request freshness at the origin plus the no-store header on both responses; the edge-cache check itself is deployed-only and is the human step in the Manual verification plan (to_verify route), which no runner reaches |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client sends GET /api/time, Then the status is 200 and the Cache-Control header is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the run passes including the header test |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; the deployed check is manual | Given the deployed API behind its edge cache, When a client sends GET /api/time twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion is a response header, not a UI behaviour; verify it from a terminal against the local stack.
Prerequisites: the stack is running locally (`docker compose up -d --build` from the repository root), the backend answering on `http://localhost:8010`.
1. Run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers of that output → a line `cache-control: no-store` is present (header names may print in lower case).
3. Read the body of that output → JSON with exactly two keys, `now` (for example `2026-12-06T10:15:30.123456+00:00`, ending in `+00:00`) and `timezone` with the value `UTC`.
4. Run `curl -si -X POST http://localhost:8010/api/time` → the status line reads `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
Not a UI behaviour; the observable check is the test run.
Prerequisites: `uv` installed, the repository checked out on this branch.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_returns_cache_control_no_store` asserts the `cache-control` response header equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Deployed-only: there is no edge cache locally, so this is the human check on the deployed environment after merge (the item moves to To verify). No deployed host is recorded in `docs/DEVELOPMENT.md` → Test environments yet; substitute the real host for `<deployed-host>`.
Prerequisites: this branch merged and deployed to the environment behind the CDN.
1. Run `curl -si https://<deployed-host>/api/time` (a GET; a HEAD request answers 405 on this route) → status 200, a `cache-control: no-store` header, and a body with a `now` value; note it.
2. Wait one second, then run `curl -si https://<deployed-host>/api/time` again → status 200 and a `now` value different from step 1's.
3. Compare the two responses' headers → neither carries a CDN cache-hit marker (for example `x-cache: HIT` or a growing `age` header); if one does, the CDN is still caching and the check fails.

## Scope changes

- 2026-12-06 Recreated FEAT-1's /api/time slice (backend/app/routers/server_time.py, backend/app/services/server_time_service.py, backend/app/schemas/server_time.py, registration in backend/app/main.py) because it is absent from main; BUG-01's header fix has no route to hold on otherwise. Reason: FEAT-1 is complete in the tracker but its code is not on the branch base.
- 2026-12-06 Set `Cache-Control: no-store` only on the one route, in backend/app/routers/server_time.py via FastAPI's injected Response, with no middleware. Reason: the defect is one route's missing directive.
- 2026-12-06 Serialise `now` with `isoformat()` in backend/app/schemas/server_time.py, giving `+00:00` rather than Pydantic's `Z`. Reason: FEAT-1 asks for ISO 8601 UTC with an explicit offset.
