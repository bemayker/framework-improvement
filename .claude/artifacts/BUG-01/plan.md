# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). Its reproduction only runs on the deployed environment: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> Defect: on the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only):
> 1. `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`
> 2. Expected: two different `now` values. Actual: identical values.
>
> Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
- Comment (tracker | PR): none. The tracker item carries no comments this run (recorded in `.claude/artifacts/BUG-01/decisions.md`), and this is a first plan on a fresh branch.
- Merged since the last plan: n/a (fresh plan, branched from current main at 544e6884).
- Assumption (ambiguity, recorded rather than blocking): FEAT-1 is complete in the tracker but `backend/app/routers/server_time.py` and its schema and service are absent from `main` (the sandbox reset removed them; `backend/app/main.py` registers only the version, notes and health routers). The fix cannot add a header to a route that does not exist, so this plan recreates the minimal FEAT-1 slice the ticket names, `GET /api/time`, with the response shape `{"now": "<ISO 8601 UTC>", "timezone": "UTC"}` that this item's earlier fix commits (8de1d969) carried. No other FEAT-1 behaviour is invented.

## Plan Overview
Backend only. Recreate the `GET /api/time` endpoint in the project's router, service and schema layering (`project-standards.md` Layout and Naming), set `Cache-Control: no-store` on its response in the router, and register the router in `backend/app/main.py`. Tests: integration tests on the real HTTP cycle assert the header and a fresh `now` per request; a unit test covers the service; the existing app-factory unit test file gains a route-registration test. No frontend, no database, no external API. Criterion 3 is a human check on the deployed environment, documented in the manual verification plan.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time, with response header `Cache-Control: no-store` (the fix). Any other method answers 405 (FastAPI default).
- Service layer: `backend/app/services/server_time_service.py`, `get_server_time() -> datetime` returning `datetime.now(timezone.utc)`, computed per call (no module-level caching).
- Router: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["server-time"])`; the handler takes FastAPI's injected `Response` and sets `response.headers["Cache-Control"] = "no-store"`, then returns `ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")`. The module docstring names BUG-01 and why the header exists (`project-standards.md` Documentation convention).
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: Literal["UTC"]`.
- App factory: `backend/app/main.py` imports the router and adds `app.include_router(server_time_router)` after the existing three; the module docstring gains one clause naming FEAT-1/BUG-01's time router. No CORS change: the middleware already allows GET.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, headers include `Cache-Control: no-store`, body:

```json
{"now": "2026-12-08T09:30:00.123456+00:00", "timezone": "UTC"}
```

## Technology Selection
- Server time: chose the standard library `datetime.now(timezone.utc)` over any third-party time library, because the stdlib covers a timezone-aware UTC timestamp.
- Cache directive: chose setting the header on FastAPI's injected `Response` (an installed dependency) over a custom middleware or a new caching dependency, because one header on one route needs no new component.
- Response schema: chose pydantic `BaseModel` (installed with FastAPI) over a hand-built dict serializer.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store` on the response
- [B] backend/app/services/server_time_service.py: `get_server_time()`, current UTC time computed per call
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` with `now` and `timezone`
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for the header, the body shape, a fresh `now` per request, and 405 on POST
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `get_server_time()`
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios per criterion (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring clause
- [B] backend/tests/unit/test_main_unit.py: add a test that the app registers `/api/time`

No lockfile changes: no dependency is added or changed. No `README.md` or `docs/DEVELOPMENT.md` edit: the feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs browser navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_server_time()` returns a timezone-aware UTC datetime, returns a fresh value per call (patched clock), and the app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: the real FastAPI request/response cycle for `GET /api/time`: 200 with the `Cache-Control: no-store` header, body shape, two consecutive requests yield different `now` values, and POST answers 405. No database is needed for this route.
  - Directory: backend/tests/integration/
- E2E tests: no spec for this item. No criterion involves UI navigation or interaction; the endpoint has no frontend consumer.
  - Directory: e2e/tests/
  - File: none for BUG-01
- UAT scenarios: one Gherkin scenario per criterion plus an edge case (POST is rejected); criterion 3 is a manual step on the deployed environment.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_cache_control_no_store`, `test_get_time_returns_200_with_utc_now` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of that router test |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_returns_a_fresh_now_on_each_request`, `test_get_server_time_returns_a_new_value_on_each_call` | verifying it needs no navigation or interaction: locally there is no edge cache, so the executed test proves the server computes `now` per request and the header forbids caching; the deployed check itself is the human step in the Manual verification plan |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running When a client requests GET /api/time Then the response has header Cache-Control no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite When the server time integration tests run Then they pass, including the header assertion |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed environment When GET /api/time is called twice one second apart Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the backend runs locally (`docker compose up` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`); no database is needed for this route.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → status line `HTTP/1.1 200 OK`.
2. Read the response headers → a line `cache-control: no-store` is present.
3. Read the body → JSON of the shape `{"now": "2026-12-08T09:30:00.123456+00:00", "timezone": "UTC"}`, with `now` ending in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_returns_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
Not verifiable locally: there is no edge cache in front of the local API, so this is a human check on the deployed environment after merge and deploy (the item's `to_verify` route).
Prerequisites: the fix is merged and deployed; you know the deployed host name.
1. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies are printed.
2. Compare the two `now` values → they differ (the second is about one second later than the first).
3. Run `curl -s -D - -o /dev/null https://<deployed-host>/api/time` (a GET that prints only the headers; the route does not answer HEAD) → the headers include `cache-control: no-store`, and no CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) is present.
