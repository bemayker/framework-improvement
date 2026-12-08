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
- Tracker comments: none on the item (0 read, per the dispatch and `.claude/artifacts/BUG-01/decisions.md`).
- Merged since the last plan: no `[merged-since]` lines were dispatched. Checked main as it stands now (base `cea85733`): `backend/app/routers/server_time.py`, any server-time schema or service, and the `/api/time` registration in `backend/app/main.py` are all ABSENT. The previous BUG-01 fix (#1351) and FEAT-1's code were reset off main (#1359, and the sandbox reset the map row names). → re-scoped to: this plan recreates FEAT-1's `GET /api/time` slice (schema, service, router, registration) and adds the header fix on top of it.
- Assumption (recorded instead of a blocking question): criterion 1 cannot be met by an endpoint that does not exist, so recreating FEAT-1's endpoint is in scope for this item, built to FEAT-1's own tracker criteria (200 with `{"now": ISO 8601 UTC with explicit offset, "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema in `backend/app/schemas/`). Nothing beyond FEAT-1's criteria and this item's criteria is added.

## Plan Overview
Backend only. Recreate `GET /api/time` in the project's router, service, schema layering (canonical modules: `routers/notes.py`, `services/note_service.py`, `schemas/note.py`; closest sibling `routers/version.py`), register it in `create_app()` in `backend/app/main.py`, and set `Cache-Control: no-store` on every response of that route so the edge cache in front of the deployed API stops serving a stored copy. Coverage is unit (service clock, serialisation) plus integration (real HTTP cycle through TestClient, asserting the header and per-request freshness). Criterion 3 is a deployed-environment human check: its automated proxy is the integration tier, and the manual step lives in the UAT script.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; every response carries `Cache-Control: no-store`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["server-time"])`, mirroring `routers/version.py`. The handler takes FastAPI's injected `response: Response` parameter, sets `response.headers["Cache-Control"] = "no-store"`, and returns `ServerTimeResponse(now=server_time_service.get_server_time(), timezone="UTC")`. The header is set in the router, at the HTTP boundary, because it is a transport concern and not business logic. Define the header value as a module constant (`NO_STORE = "no-store"`) so the test and the router share one spelling.
- Service layer (`backend/app/services/server_time_service.py`): `get_server_time() -> datetime` returning `datetime.now(timezone.utc)`, computed per call, never cached or memoised, always timezone-aware.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: str`; a `field_serializer("now")` returning `value.isoformat()` so the wire value carries the explicit `+00:00` offset (Pydantic's default would emit `Z`). Docstrings on the class and serializer (project-standards Gate row `docstrings`).
- App factory (`backend/app/main.py`): import the router and `app.include_router(server_time_router)` next to the existing three; update the module docstring's list of registrations. No middleware change: CORS already allows `GET`, and a response header the browser does not read needs no `expose_headers`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-08T10:04:19.123456+00:00", "timezone": "UTC"}
```

- Other methods: `POST /api/time` returns 405 (FastAPI default, no extra code).

## Technology Selection
- Current time: chose stdlib `datetime.now(timezone.utc)` over an installed or new date library (none installed; `pendulum`/`arrow` would be a new dependency for one call), because the stdlib covers an aware UTC timestamp fully.
- Cache directive: chose FastAPI's injected `Response` parameter (already installed) setting one header in the route over a custom middleware or a caching library such as `fastapi-cache2`, because the defect is one route's missing header and a middleware would widen the change to every route.
- ISO 8601 with explicit offset: chose stdlib `datetime.isoformat()` inside a Pydantic `field_serializer` (Pydantic already installed) over a hand-written format string, because `isoformat()` on an aware UTC datetime already yields `+00:00`.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now` aware datetime serialised with `+00:00`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning `datetime.now(timezone.utc)` per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router setting `Cache-Control: no-store` on the response
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service and the schema serialisation
- [B] backend/tests/integration/test_server_time_integration.py: integration tests for `GET /api/time` (status, body shape, offset, header, freshness, 405)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios, one per criterion plus one edge case
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the server-time router in `create_app()`; module docstring lists it
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency is added or changed, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec is written: no criterion needs navigation or interaction through a UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `server_time_service.get_server_time()` (returns an aware datetime with UTC offset zero; two calls do not return a cached value, with the clock monkeypatched; the result is never naive) and `ServerTimeResponse` serialisation (`now` serialises with `+00:00`, `timezone` is `UTC`); app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_service_unit.py`, existing `test_main_unit.py`)
- Integration tests: `GET /api/time` through the session `client` fixture from `backend/tests/conftest.py`: 200 with the exact key set, `now` parses with `datetime.fromisoformat` to offset zero, `Cache-Control` header equals `no-store`, two consecutive requests return different `now` (strictly increasing; no sleep), and `POST /api/time` returns 405. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E is ENABLED, but no criterion requires navigation or interaction through the UI; the endpoint has no frontend consumer.
  - Directory: e2e/tests/
  - File: not created ({feature_id}_{slug}.spec.ts would be `BUG-01_server_time_edge_cache.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (POST is rejected), and the manual script carrying the deployed-environment curl check of criterion 3.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header of a router, read off the real HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is satisfied by the router integration test itself existing and passing |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_returns_different_now_on_consecutive_requests`, `test_get_server_time_returns_fresh_value_per_call` | verifying it needs no navigation or interaction, and no local tier can reach the deployed edge cache: the automated proxy asserts per-request freshness plus the no-store header that stops the CDN storing the response; the deployed curl check is the manual UAT step |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests GET /api/time, Then the response status is 200 and its Cache-Control header is no-store |
| 2 | A test asserts the header on the response | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the header test passes |
| 3 | After deploy, two requests a second apart return different `now` | covered at Integration, see Criterion coverage; deployed check is manual | Given the API is deployed behind the edge cache, When GET /api/time is requested twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally (`docker compose up -d` from the repo root), backend on `http://localhost:8010`. This criterion has no UI; the observable check is the response header.
1. In a terminal run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`, the headers include `cache-control: no-store`, and the body looks like `{"now":"2026-12-08T10:04:19.123456+00:00","timezone":"UTC"}` with a `+00:00` offset.
2. Run `curl -si -X POST http://localhost:8010/api/time` → the status line reads `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. From the repo root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts the response's `Cache-Control` header equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: this change is merged and deployed; you know the deployed host (replace `deployed-host` below). This criterion has no UI and cannot be checked locally, because there is no edge cache locally.
1. Run `curl -si https://deployed-host/api/time` → status 200, header `cache-control: no-store` present (any CDN cache-status header should read a miss or bypass, not a hit); note the `now` value.
2. Wait one second, then run `curl -s https://deployed-host/api/time` again → the `now` value is later than the one noted in step 1, by about one second.
3. Repeat steps 1 and 2 once more → again two different `now` values; identical values on any pair is a fail.
