# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> **Defect.** On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> **Reproduction (deployed only):** `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> **Notes:** Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
- Comment (tracker): the task's comments are automated framework notes only (per the dispatch) → not acted on because none carries a requirement or correction.
- Scheduling note (feature map, shared_risk_notes): "FEAT-1 is complete in the tracker but its server-time code may be absent from main" → Addressed by: verified on `main` and `origin/main` (2026-12-05): there is no `backend/app/routers/server_time.py`, no server-time schema or service, and `backend/app/main.py` registers only the version, notes and health routers. This plan therefore recreates the FEAT-1 endpoint (its own acceptance criteria: 200 with `now` as ISO 8601 UTC with explicit offset plus `timezone: "UTC"`, computed per request, body defined by a Pydantic schema in `backend/app/schemas/`) as the minimum prerequisite for the fix, and adds the header. Assumption recorded: recreating FEAT-1's endpoint is in scope, because criterion 1 cannot be met on an endpoint that does not exist; nothing beyond FEAT-1's own criteria is added.
- Scheduling note: "TEST-09 may edit backend/app/main.py; state whether BUG-01 touches main.py" → Addressed by: **BUG-01 DOES modify `backend/app/main.py`** (one import and one `app.include_router(server_time_router)` line), and `backend/tests/unit/test_main_unit.py` (one route-registration test). Serialize this build with TEST-09 when TEST-09's manifest also lists `main.py`.

## Plan Overview
Backend only. Recreate the `GET /api/time` slice in the project's Router to Service layering (no repository, no database), following the canonical version slice (`routers/version.py`, `schemas/version.py`, `services/version_service.py`): a Pydantic response schema, a one-function service returning the current aware UTC datetime, and a router that sets `Cache-Control: no-store` on every response. Register the router in `create_app()`. Unit and integration tests cover the header (criteria 1 and 2), the shape and offset, and per-request freshness (the local half of criterion 3). Criterion 3 itself is verified by a human on the deployed environment after merge (the item carries the `mayker:to-verify` tag).

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current time; every response carries `Cache-Control: no-store`.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: datetime` and `timezone: str` (value `"UTC"`). Pydantic serialises an aware UTC datetime with its offset (`+00:00` or `Z`); the service guarantees awareness, so `now` is never naive.
- Service layer (`backend/app/services/server_time_service.py`): `get_server_time() -> datetime` returning `datetime.now(timezone.utc)`, called per request (no caching, no module-level value). Constant `SERVER_TIMEZONE = "UTC"`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["server-time"])`; handler `get_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = "no-store"` and returns `ServerTimeResponse(now=get_server_time(), timezone=SERVER_TIMEZONE)`. The header is set in the handler for this route only: the defect is scoped to this endpoint, and a global middleware would change caching for every other route (gold plating per `user_story_alignment.md` Section 3).
- App factory (`backend/app/main.py`): import `router as server_time_router` and add `app.include_router(server_time_router)` after the existing three; update the module docstring's registration list. No other change to `main.py`. CORS stays `GET, POST`, which already covers this GET.
- Repository layer: none (no data access).
- Migrations: none.
- Docstrings: module docstring naming BUG-01 (and FEAT-1 for the recreated endpoint) and a one-line docstring on every function, per `.claude/project-standards.md`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: `200 OK`, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-05T17:04:12.345678Z", "timezone": "UTC"}
```

  `now` is ISO 8601 in UTC with an explicit offset (`Z` or `+00:00`, whichever Pydantic emits for an aware UTC datetime; tests parse it and assert `utcoffset() == timedelta(0)` rather than matching the literal suffix).
- Errors: `405 Method Not Allowed` for any other method (FastAPI default).

## Technology Selection
- Current-time source: chose the standard library `datetime.now(timezone.utc)` over any time library (none needed; stdlib gives an aware UTC datetime).
- Response schema: chose Pydantic `BaseModel`, already installed with FastAPI, over a bare dict (FEAT-1 requires a schema) or a new serialisation dependency.
- Cache-Control header: chose FastAPI's native `Response` parameter (`response.headers[...]`) over a new middleware or a caching library, because one header on one route is a one-line handler concern.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now: datetime`, `timezone: str`).
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning the per-request aware UTC datetime, and `SERVER_TIMEZONE`.
- [B] backend/app/routers/server_time.py: `GET /api/time` router; sets `Cache-Control: no-store` on the response.
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `get_server_time()` (aware, UTC offset zero, fresh per call).
- [B] backend/tests/integration/test_server_time_integration.py: HTTP cycle tests: 200 and shape, the `Cache-Control: no-store` header, per-request freshness, 405 on POST.
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED).
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan.
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3.

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` in `create_app()`; docstring lists the new router. BUG-01 touches `main.py` (shared with TEST-09).
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route` asserting `/api/time` is registered.

No dependency manifest changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` edit: the feature adds one route and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `get_server_time()` returns an aware datetime with zero UTC offset; two calls with a patched clock return the two clock values (computed per call, not cached); service layer.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: real HTTP request/response cycle through the session `client` fixture in `backend/tests/conftest.py`: 200 with `{now, timezone}` where `now` parses with zero offset and `timezone == "UTC"`; the response header `Cache-Control` equals `no-store`; two requests with the service clock monkeypatched to successive values return different `now` (deterministic, no sleep); POST returns 405. No database is needed.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion requires navigation or interaction through the UI (the endpoint has no frontend consumer), so per `testing_standards.md` Section 6 no browser spec is written; the E2E toggle stays ENABLED and simply has nothing to cover here.
  - Directory: e2e/tests/
  - File: none (would be e2e/tests/BUG-01_server_time_edge_cache.spec.ts)
- UAT scenarios: one scenario per criterion plus one edge-case scenario (POST is rejected with 405).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of the router-level header assertion itself |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_two_requests_return_different_now`, `test_get_server_time_is_computed_per_call` | verifying it needs no navigation or interaction: no UI exists for this endpoint and CI has no edge cache; the tests cover the local half (fresh per request plus the no-store directive the CDN honours), and the deployed half is the human check in the Manual verification plan |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then they pass, including the header assertion |
| 3 | Two deployed requests a second apart differ | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed API behind the CDN, When GET /api/time is requested twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion has no UI; the observable check is the response header.
Prerequisites: the stack is running locally (`docker compose up -d --build` from the repo root), backend published on port 8010.
1. Run `curl -si http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-05T17:04:12.345678Z","timezone":"UTC"}`.
2. Read the `now` value → it ends in `Z` or `+00:00` (an explicit UTC offset, never a bare time).
3. Run `curl -si -X POST http://localhost:8010/api/time` → status line `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` → it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response.

### Criterion 3: After deploy, the reproduction returns two different values
This criterion has no UI and runs only on the deployed environment; the observable check is two response bodies.
Prerequisites: the fix is merged and deployed; you know the deployed API host (here `<deployed-host>`).
1. Run `curl -si https://<deployed-host>/api/time` → `200`, header `cache-control: no-store`; note the `now` value (e.g. `2026-12-05T17:10:00.120000Z`).
2. Wait one second, then run `curl -s https://<deployed-host>/api/time` again → a different `now` value, about one second later than the first (e.g. `2026-12-05T17:10:01.140000Z`).
3. If the CDN adds a cache-status header (for example `cf-cache-status`, `x-cache` or `age`), read it on step 1's response → it does not report a cache HIT, and `age` is absent or `0`.
