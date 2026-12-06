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
- [ ] `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] A test asserts the header on the response.
- [ ] After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
- Comment (tracker): 81 comments read across 4 pages, all automated PR notices from earlier runs → Addressed by: not acted on because none carries a requirement, correction or amendment to the item text.
- Merged since the last plan: n/a (fresh plan, branched from current main at 88fbe6e4; no earlier plan.md exists for this item on this base).
- Assumption (scope, recorded instead of blocking): the item says "FEAT-1 is complete", but main at 88fbe6e4 carries no `GET /api/time` code at all (no `backend/app/routers/server_time.py`, no registration in `backend/app/main.py`; the sandbox reset 88fbe6e4 removed it, and earlier BUG-01 fixes 7c70fd7c and 25ee19e2 were reset away with it). A header cannot be added to a route that does not exist, so this plan recreates FEAT-1's endpoint exactly as FEAT-1's acceptance criteria define it (`{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, computed per request, a Pydantic schema in `backend/app/schemas/`) and adds the `Cache-Control: no-store` fix on it. Nothing beyond FEAT-1's contract and this item's header is added: no other cache headers (no `Pragma`, no `Expires`), no middleware-wide header, no change to other routes.

## Plan Overview
Backend only. Recreate the `GET /api/time` slice in the project's router, service and schema layering (`backend/app/routers/server_time.py`, `backend/app/services/server_time_service.py`, `backend/app/schemas/server_time.py`), register the router in `backend/app/main.py`, and have the route set `Cache-Control: no-store` on its response so no shared cache (the deployed CDN) stores it. Unit tests cover the service (aware UTC, explicit offset, per-call freshness); integration tests cover the full HTTP cycle including the header assertion; the app-factory unit test asserts the route is registered. No frontend, database, configuration or dependency change.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current time in UTC with `Cache-Control: no-store` on the response.
- Service layer: `backend/app/services/server_time_service.py` exposes `get_current_utc_time() -> str`, returning `datetime.now(timezone.utc).isoformat()` (an offset-aware string ending in `+00:00`, never naive). It is evaluated on every call, never cached at module level. Module docstring names FEAT-1 and BUG-01; one-line docstrings on public functions (project-standards Documentation convention, enforced by the ruff docstrings gate row).
- Router layer: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["server-time"])`, mirroring `backend/app/routers/version.py`. The handler takes FastAPI's `response: Response` parameter, sets `response.headers["Cache-Control"] = "no-store"`, and returns `ServerTimeResponse(now=server_time_service.get_current_utc_time(), timezone="UTC")`. The router calls the service through its module (`from app.services import server_time_service`) so tests can monkeypatch the clock function.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: str`. `now` is a string rather than `datetime` on purpose: Pydantic v2 serializes an aware UTC datetime with a `Z` suffix, while FEAT-1's contract and the tests expect the explicit `+00:00` offset that `isoformat()` produces.
- Registration: `backend/app/main.py` imports `router as server_time_router` and calls `app.include_router(server_time_router)` after the existing three; update the module docstring's list of registered routers to name FEAT-1 and BUG-01. No change to the CORS middleware or lifespan.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no query parameters.
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-06T08:15:30.123456+00:00", "timezone": "UTC"}
```

- Other methods: `POST /api/time` returns 405 (FastAPI default, asserted as the endpoint's only reachable error case).

## Technology Selection
- `Cache-Control: no-store` header: chose FastAPI's own `Response` parameter in the route handler (an installed dependency) over a custom middleware or a new caching-headers library, because the header is required on this one route only and the framework sets it in one line.
- Current UTC time: chose the standard library's `datetime.now(timezone.utc).isoformat()` over any date library (none is installed, and none is needed for an offset-aware ISO string).
- Response schema: chose Pydantic `BaseModel` (installed, the project's schema convention) over a bare dict, as FEAT-1's criteria require.
- No net-new dependency is introduced.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now: str`, `timezone: str`)
- [B] backend/app/services/server_time_service.py: `get_current_utc_time()` returning the offset-aware ISO 8601 UTC string, computed per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router that sets `Cache-Control: no-store` and returns `ServerTimeResponse`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (offset, timezone awareness, per-call freshness)
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for `/api/time` (200 and shape, `Cache-Control: no-store`, per-request freshness, 405 on POST)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation is ENABLED)

### Modified files
- [B] backend/app/main.py: import and register the server-time router; update the module docstring's router list
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route` asserting `/api/time` is registered

No lockfile changes: no dependency is added or changed. Neither README.md nor docs/DEVELOPMENT.md needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `server_time_service.get_current_utc_time()`: happy path (parses with `datetime.fromisoformat`, `utcoffset()` is zero and not None, string ends in `+00:00`); edge case (two calls with a monkeypatched `datetime` source a second apart return different strings, proving no module-level caching). The service has no error path of its own (it takes no input and touches no I/O), so no error case is written for it; the endpoint's only reachable error (405) is covered at integration. App factory: `/api/time` route registered.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP request/response cycle through the session `client` fixture in `backend/tests/conftest.py` (no database needed): 200 with the contract's body shape and `timezone == "UTC"`; `Cache-Control` header equals `no-store`; two requests with the service clock monkeypatched to return distinct values yield distinct `now` values (per-request freshness, no sleeping); `POST /api/time` returns 405.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. No acceptance criterion involves navigation or interaction through the UI, and the frontend does not consume `/api/time` (see Criterion coverage). The Phase D smoke run therefore has no spec of this item's own.
  - Directory: e2e/tests/
  - File: none (would be `BUG-01_server_time_edge_cache.spec.ts`; not created)
- UAT scenarios: one scenario per criterion (header present, test asserts the header, deployed reproduction returns two values) plus one edge-case scenario (POST is rejected with 405).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_server_time_sets_cache_control_no_store`, `test_get_server_time_returns_200_with_utc_now` | verifying it needs no navigation or interaction: it is a response header on a router, read straight off the HTTP response |
| 2 | A test asserts the header on the response | Integration | `test_get_server_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is satisfied by the existence and pass of this router test itself |
| 3 | After deploy, the reproduction returns two different values (human, deployed environment) | Integration | `test_get_server_time_computes_now_per_request`, `test_get_current_utc_time_returns_fresh_value_per_call`, `test_get_server_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction, and no local tier can reach the deployed CDN: CI covers both causes (per-request computation and the no-store directive), and the deployed check itself is the human step in the Manual verification plan |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/time, Then the response has header Cache-Control no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the run passes with the header test included |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed environment, When GET /api/time is requested twice a second apart, Then the two now values differ |

## Manual verification plan
None of these criteria can be verified through the UI: the frontend does not call `/api/time`. Each block gives the observable check to run instead.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally with `docker compose up -d` from the repository root (backend on `http://localhost:8010`).
1. In a terminal, run `curl -s -D - http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers printed above the body → a line `cache-control: no-store` is present (header names may print in lower case).
3. Read the body → JSON of the shape `{"now":"2026-12-06T08:15:30.123456+00:00","timezone":"UTC"}`: `now` ends in `+00:00` and `timezone` is `UTC`.

### Criterion 2: A test asserts the header on the response
Prerequisites: a checkout of the branch with `uv` installed.
1. From the repository root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → a test named `test_get_server_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the fix is merged and deployed; you know the deployed host name.
1. Run `curl -s -D - https://<deployed-host>/api/time` → status 200, and a `cache-control: no-store` header is present in the response as served through the CDN (if the CDN strips or rewrites it, stop and record that: the fix did not reach the edge).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies print one after the other.
3. Compare the two `now` values → they differ (the second is about one second later than the first). Identical values mean the edge still caches the response and the item fails verification.
