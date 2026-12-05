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
<!-- No tracker or PR comment to record: the tracker carries only framework PR-opened notes (0 actionable, per decisions.md). The two lines below record the assumptions a reviewer most needs to see. -->
- Comment (tracker): none actionable; only framework PR-opened notes → Addressed by: not acted on because they carry no feedback on the item.
- Merged since the last plan: n/a (fresh plan, branched from current main at 864ddf0b; no earlier plan exists on main for BUG-01).

Assumptions recorded instead of blocking (`user_story_alignment.md` Sections 2 and 4):

1. FEAT-1 is complete in the tracker, but its `GET /api/time` code is **absent at the plan base** (verified: no `server_time` module under `backend/app/`, no `/api/time` reference in `backend/app`, `backend/tests` or `frontend/src`, and `backend/app/main.py` registers only the version, notes and health routers). A header cannot be added to a route that does not exist, so this plan recreates the minimal FEAT-1 slice (router, schema, service, registration in `main.py`) and adds the header. This is a scope change forced by the repository state, not gold plating: without it criterion 1 is unsatisfiable.
2. FEAT-1's original specification text is not in this dispatch. The response shape `{"now": "<ISO-8601 UTC with +00:00 offset>", "timezone": "UTC"}` is taken from this item's own earlier build on this branch name (commit 224bd211, since reset by the sandbox), which is the only record of the contract in the repository. If FEAT-1's spec differs, the header fix is unaffected; only the body shape would need adjusting.
3. The header is set **on the route only**, not as an app-wide middleware: the defect names `/api/time`, and changing the caching of every other route is outside the criteria (`user_story_alignment.md` Section 3).

## Plan Overview
Backend only. Recreate the `GET /api/time` endpoint in the project's Router to Service layering (router `backend/app/routers/server_time.py`, schema `backend/app/schemas/server_time.py`, service `backend/app/services/server_time_service.py`), register it in `backend/app/main.py`, and set `Cache-Control: no-store` on every response of that route so the CDN in front of the API never stores it. No repository layer: the endpoint reads the clock, not the database. Tests at unit and integration tier; no frontend, no E2E (no criterion involves the UI).

**`backend/app/main.py` IS touched** (one import and one `app.include_router(...)` line). TEST-09, planned in parallel, may also edit it; the builds must be serialized when both manifests list it (see `shared_risks.md`).

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this item)

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; every response carries `Cache-Control: no-store`.
- Service layer: `server_time_service.get_server_time()` returns `datetime.now(timezone.utc)`, read on every call and never held at module level, so no layer of this process can serve a stale value. Module docstring names FEAT-1 and BUG-01 and the why (project standards, Documentation convention).
- Router layer: `APIRouter(prefix="/api", tags=["time"])`, matching `backend/app/routers/health.py`. The handler takes FastAPI's injected `Response` and sets `response.headers["Cache-Control"] = "no-store"`, then returns `ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")`. Import the service function by name (`from app.services.server_time_service import get_server_time`) so the integration test can monkeypatch `app.routers.server_time.get_server_time`.
- Schema: `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: str`. `now` is a string so the explicit `+00:00` offset of `isoformat()` is preserved.
- App wiring: `backend/app/main.py` imports `router as server_time_router` and calls `app.include_router(server_time_router)` after the existing three; update the module docstring's list of registering features to name FEAT-1 and BUG-01. CORS `allow_methods` already includes GET; nothing else in `main.py` changes.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters
- Response: `200 OK`, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-05T10:15:30.123456+00:00", "timezone": "UTC"}
```

- Other methods: `POST /api/time` answers `405 Method Not Allowed` (FastAPI default; asserted as the router error case).

## Technology Selection
- Current time: chose the standard library `datetime.now(timezone.utc)` over any time library, because the stdlib covers an aware UTC timestamp completely.
- Cache directive: chose FastAPI's built-in injected `Response` header on the route over a custom or third-party caching middleware, because one header on one route needs no middleware and a middleware would widen the change to every route.
- Response schema: chose Pydantic (already installed with FastAPI) over a hand-built dict, matching the sibling `schemas/health.py`.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` route that sets `Cache-Control: no-store` and returns the server time
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` response schema (`now: str`, `timezone: str`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning the current aware UTC datetime, read per call
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `get_server_time()`
- [B] backend/tests/integration/test_server_time_integration.py: router tests for `GET /api/time`, including the header assertion
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; docstring names FEAT-1 and BUG-01. YES, main.py is touched.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is registered

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the item adds one endpoint and changes no project structure, run configuration, dependencies or test infrastructure. No E2E spec: no criterion needs navigation or interaction through the UI.

## Testing Strategy
- Unit tests: `server_time_service.get_server_time()`: returns a timezone-aware datetime whose UTC offset is zero (happy path); two calls with a monkeypatched clock return the two different clock values, proving nothing is cached at module level (edge case); and `test_create_app_registers_time_route` in `test_main_unit.py` for the wiring.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: full HTTP cycle via the shared `client` fixture (`backend/tests/conftest.py`; the endpoint needs no database, and the app's lifespan only warns when DATABASE_URL is unset). Assert status 200 and `response.headers["cache-control"] == "no-store"`; assert the body shape (`timezone == "UTC"`, `now` parses with `datetime.fromisoformat` and has a zero UTC offset); assert two consecutive requests reflect two different clock readings by monkeypatching `app.routers.server_time.get_server_time` with two fixed, different datetimes (deterministic, no sleep) and asserting each response's `now` and that both carry `no-store`; assert `POST /api/time` answers 405.
  - Directory: backend/tests/integration/
- E2E tests: none warranted: no criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, fourth question, asked per criterion below).
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (POST rejected), in Gherkin; criterion 3's scenario is the deployed-environment curl check, executed by a human.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_returns_200_with_no_store_cache_control`, `test_create_app_registers_time_route` | Verifying it needs no navigation or interaction: it is a response header of a router, read over HTTP |
| 2 | A test asserts the header on the response | Integration | `test_get_time_returns_200_with_no_store_cache_control` | The criterion is itself the existence of this router test; no UI is involved |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_returns_different_now_on_consecutive_requests`, `test_get_server_time_reads_the_clock_on_every_call`, `test_get_time_returns_now_in_utc` | No UI is involved; the edge cache exists only on the deployed host, so the executed tests prove the app side (fresh value per request, uncacheable header) and the deployed check is the human step in the Manual verification plan |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When I run test_server_time_integration.py, Then the run passes including the header test |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed environment, When I request GET /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
<!-- No criterion is verifiable through the UI: this item is one backend response header. Each block gives the observable check instead. -->
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion has no UI; the observable check is the response header.
Prerequisites: the backend is running locally (`uv run --directory backend uvicorn app.main:app --port 8000`), no database needed.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the headers of that same output → a line `cache-control: no-store` is present.
3. Read the body → JSON with a `now` value ending in `+00:00` and `"timezone":"UTC"`.
4. Run `curl -si -X POST http://localhost:8000/api/time` → the status line reads `405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
This criterion has no UI; the observable check is the test run.
Prerequisites: the repository checked out on the branch `feature/BUG-01-server-time-edge-cache`.
1. Open `backend/tests/integration/test_server_time_integration.py` → a test named `test_get_time_returns_200_with_no_store_cache_control` asserts the `cache-control` header equals `no-store`.
2. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 3: After deploy, the reproduction returns two different values
This criterion has no UI and can only be seen on the deployed environment (locally nothing caches). The observable check is two curl calls against the deployed host.
Prerequisites: the fix is merged and deployed; you know the deployed API host (shown here as `deployed-host`).
1. Run `curl -si https://deployed-host/api/time` → status 200 and a `cache-control: no-store` header (if the CDN adds an `age:` header, it reads 0 or is absent).
2. Wait one second, then run `curl -s https://deployed-host/api/time` again → the body's `now` value is later than the one from step 1, not identical.
3. Repeat steps 1 and 2 once more → again two different `now` values. If they are identical, the CDN is overriding origin headers: record that on the item instead of marking it verified.
