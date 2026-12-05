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
- Comment (tracker): none actionable. The task thread was read in full (4 pages, 77 comments, paged with start/start_id until a page returned fewer than 25). Every one of the 77 begins "mayker-dev:" (framework-authored PR-opened notes from earlier runs) and is ignored per the dispatch. No human comment exists, so nothing overrides the description → Addressed by: planning from the description alone.
- Merged since the last plan: n/a (fresh plan, branched from current main 4c9353034c00befc2248253cd0a797b6b10e7dbb; no earlier BUG-01 plan exists in this checkout).

Assumptions (recorded per `user_story_alignment.md` Section 4, no blocking question):
- A1. FEAT-1's code is absent from main. Verified in the tree at 4c935303: `backend/app/routers/server_time.py` does not exist, and `backend/app/main.py` registers only the version, notes and health routers (reset #1241 removed the slice #1233 had added). The endpoint the defect names therefore has to exist for criterion 1 to be met, so this plan recreates FEAT-1's `/api/time` slice to FEAT-1's own acceptance criteria (body `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, a Pydantic schema in `backend/app/schemas/`, router registered in `main.py`) and nothing beyond them. This is the minimum needed, not gold plating: without it there is no response to put the header on.
- A2. The header is set on the one route (`GET /api/time`) and not as app-wide middleware: the criterion names one route, and a global `no-store` would change the caching of every other endpoint (scope containment).
- A3. Criterion 3 cannot be verified before deploy and no deployed host is named in this repository; the build produces the human check (manual verification plan, Criterion 3) and the item takes the `to_verify` route after merge. The automated proxy for it is the per-request freshness test plus the header test.

## Plan Overview
Backend only. Recreate the server-time slice FEAT-1 delivered (schema, a one-function service, router) and set `Cache-Control: no-store` on the `GET /api/time` response, so an edge cache in front of the API stops serving a stale `now`. Register the router in `backend/app/main.py`. Unit tests cover the service (aware UTC, explicit offset); integration tests cover the response shape, the header and per-request freshness through a real HTTP cycle. No frontend, no database, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time` returns 200 with `ServerTimeResponse` and the response header `Cache-Control: no-store`. Router at `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["time"])`, following the shape of `backend/app/routers/version.py`. It imports the service as a module (`from app.services import server_time_service`, the shape `backend/app/routers/health.py` uses) and calls `server_time_service.get_current_server_time()` inside the handler, so a test can monkeypatch the function on the module. The handler takes FastAPI's `response: Response` parameter and sets `response.headers["Cache-Control"] = "no-store"` before returning the model, so `response_model` serialisation is kept.
- Service layer: `backend/app/services/server_time_service.py` with `get_current_server_time() -> datetime`, returning `datetime.now(timezone.utc)` (timezone-aware, never naive), called once per request from the handler (never at import time, so each request gets a fresh value). Module docstring names BUG-01 and FEAT-1; one-line docstring on the function (project standards, Documentation convention).
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: str` (value `"UTC"`). Pydantic serialises an aware UTC datetime as ISO 8601 with an explicit offset (`2026-12-05T18:00:00.123456Z`); the integration test asserts the serialised string parses with `datetime.fromisoformat` to an aware value whose `utcoffset()` is zero.
- Registration: `backend/app/main.py` imports `server_time_router` and adds `app.include_router(server_time_router)` after the existing three; its module docstring gains one sentence naming the server-time router. CORS `allow_methods` already includes GET; no change there.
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
{"now": "2026-12-05T18:00:00.123456Z", "timezone": "UTC"}
```

- Errors: a POST to `/api/time` gets FastAPI's 405 (the only reachable error case; the route takes no input).

## Technology Selection
- Current time in UTC: chose the standard library `datetime.now(timezone.utc)` over any time library (pendulum, arrow), because stdlib gives an aware UTC datetime directly; no dependency added.
- Response header: chose FastAPI's own `Response` parameter (an installed dependency) over a custom middleware or a new caching library, because one header on one route is a single assignment.
- ISO 8601 serialisation: chose Pydantic's built-in datetime serialisation (installed) over hand-formatting with `strftime`, because it already emits the offset for an aware value.
- Server-time service, schema and router modules: no stdlib call, native platform feature or installed dependency replaces them; they are the project's own Router to Service layering (`project-standards.md` Layout) and are built here.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic model (`now: datetime`, `timezone: str`).
- [B] backend/app/services/server_time_service.py: `get_current_server_time()` returning an aware UTC datetime per call.
- [B] backend/app/routers/server_time.py: `GET /api/time` router; sets `Cache-Control: no-store` on the response.
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware, UTC offset zero, fresh per call).
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for shape, `Cache-Control: no-store`, per-request freshness and the 405.
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan below.
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import and register the server-time router; one docstring sentence naming it.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is a custom route.

No dependency is added or changed, so no lockfile (`backend/uv.lock`, `package-lock.json`) is regenerated.
Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the change adds one route inside the existing layout and alters no project structure, run configuration, dependency or test infrastructure.
No `[D]` entry: no criterion warrants a browser spec (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_current_server_time()` in the service layer. Happy path: returns a `datetime` whose `tzinfo` is set and `utcoffset()` is `timedelta(0)`. Edge case: two calls return non-decreasing values and are not the same object (fresh per call). Error case: the value is never naive (`tzinfo is not None`), asserted explicitly. Plus the router-registration check in `test_main_unit.py`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, so `test_server_time_service_unit.py`
- Integration tests: `GET /api/time` through `TestClient` (the session `client` fixture in `backend/tests/conftest.py`; no database needed). 200 with exactly the keys `now` and `timezone`, `timezone == "UTC"`, `now` parses to an aware value with offset zero; the `Cache-Control` header equals `no-store`; per-request freshness, made deterministic by monkeypatching `get_current_server_time` on the `app.services.server_time_service` module (which the router calls through the module) to return two distinct aware datetimes on successive calls and asserting the two bodies differ (no `sleep`); POST returns 405.
  - Directory: backend/tests/integration/
  - File: test_server_time_integration.py
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the app has no screen that shows server time (`testing_standards.md` Section 6, fourth question asked per criterion).
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (POST is rejected with 405), all phrased as HTTP requests, since there is no UI.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of a router-level test, satisfied by that test passing |
| 3 | After deploy, the reproduction returns two different values (human, deployed environment) | Integration | `test_get_time_returns_different_now_per_request`, `test_get_current_server_time_returns_aware_utc_datetime` | verifying it needs no UI: the automated proxy is per-request freshness plus the header; the deployed check itself is the human step in the Manual verification plan (to_verify route), which no runner can reach |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client sends GET /api/time, Then the response status is 200 and the Cache-Control header is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the header test passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed API behind its edge cache, When a client sends GET /api/time twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Not verifiable through the UI (no screen shows server time); the observable check is the response header.
Prerequisites: the backend is running locally (`docker compose up` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`), reachable at `http://localhost:8000`.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the headers of that same output → a line `cache-control: no-store` is present (header names are case-insensitive).
3. Read the body → JSON with exactly two keys, `now` (a timestamp ending in `Z` or `+00:00`) and `timezone` with the value `UTC`.

### Criterion 2: A test asserts the header on the response
Prerequisites: a checkout of the feature branch with `uv` installed.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → a test named `test_get_time_returns_cache_control_no_store` asserts that the `Cache-Control` response header equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Not verifiable through the UI and not verifiable locally (no edge cache exists locally); a human runs it on the deployed environment after merge.
Prerequisites: the merged build is deployed; you know the deployed API host (substitute it for `{deployed-host}`; this repository names none yet).
1. Run `curl -si https://{deployed-host}/api/time` → status 200 and a `cache-control: no-store` header; note the `now` value, e.g. `2026-12-05T18:00:00.123456Z`.
2. Wait one second, then run `curl -si https://{deployed-host}/api/time` again → status 200, and the `now` value differs from the one noted in step 1.
3. Inspect the response headers of step 2 for a CDN cache indicator (such as `age`, `x-cache` or `cf-cache-status`) → none reports a cache hit (`age` absent or `0`; `x-cache` or `cf-cache-status` not `HIT`).
4. Use GET only: a HEAD request is not a GET on this route and does not exercise the fix.
