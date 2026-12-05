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
- Comment (tracker): 47 comments paged by the dispatching session, 0 actionable (all framework notes) → Addressed by: nothing to act on; recorded so the absence is visible.
- Merged since the last plan: n/a (fresh plan, no `[merged-since]` lines in the dispatch; plan base d9d3d1d3 is current main).
- Assumption (recorded instead of a blocking question): FEAT-1 is `complete` in the tracker, but its code is **absent on main** (verified: no `backend/app/routers/server_time.py`, no `/api/time` route in `backend/app/main.py`; the last commit adding it, df56fd9e, was removed by reset 2273b2b7). A header cannot be added to a route that does not exist, so this plan recreates the FEAT-1 slice (schema, service, router, registration) with the header built in, following FEAT-1's own criteria for the body shape. This is a scope change against the defect's "router only" note, logged here as `user_story_alignment.md` Section 4 asks.
- Assumption: no `docs/diagnose/BUG-01.md` and no `docs/issues/BUG-01.md` exist in the repo; the tracker text above is the only source.

## Plan Overview
Backend only. Recreate `GET /api/time` in the existing Router to Service to Schema layering (the TEST-05 version slice is the template), and set `Cache-Control: no-store` on every response from it so a CDN never stores the body. Register the router in `backend/app/main.py` (one import, one `include_router` line, one docstring mention). No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this item).

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time with `Cache-Control: no-store`.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: str`. `now` is a string produced by `datetime.isoformat()` on an aware UTC datetime, so it always carries the explicit `+00:00` offset (Pydantic's own datetime serialisation would emit `Z`; a string keeps FEAT-1's "explicit offset" literal and testable).
- Service (`backend/app/services/server_time_service.py`): `get_server_time() -> datetime` returning `datetime.now(timezone.utc)`, computed per call, never naive. Module constant `SERVER_TIMEZONE = "UTC"`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["time"])`, `@router.get("/time", response_model=ServerTimeResponse)`, handler takes FastAPI's `Response` parameter and sets `response.headers["Cache-Control"] = "no-store"` before returning `ServerTimeResponse(now=get_server_time().isoformat(), timezone=SERVER_TIMEZONE)`. Module constant `NO_STORE = "no-store"`, so the test and the router share one literal source.
- `backend/app/main.py`: add `from app.routers.server_time import router as server_time_router` beside the other router imports, `app.include_router(server_time_router)` after `health_router`, and add "BUG-01 the server time router (recreating FEAT-1's slice)" to the module docstring's registration list. No change to the lifespan, the CORS middleware or `create_app`'s signature. The CORS `allow_methods` already include GET.
- Repository layer: none (no data access).
- Migrations: none.
- Docstrings: module docstring naming BUG-01 on each new file, one-line docstrings on every public function and class (`.claude/project-standards.md` Documentation convention; the `docstrings` gate row checks D101 to D103).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: none (no query, no body)
- Response: 200, header `Cache-Control: no-store`, body:
```json
{"now": "2026-12-05T08:14:50.123456+00:00", "timezone": "UTC"}
```
- Any other method: 405 (FastAPI default).

## Technology Selection
- Per-request UTC timestamp: chose the standard library `datetime.now(timezone.utc)` and `isoformat()` over any time library, because the stdlib covers aware UTC time and ISO 8601 with offset fully.
- Cache directive: chose a plain response header set through FastAPI's injected `Response` (already installed) over a caching middleware or a CDN configuration file, because one header on one route is the whole need and the repo holds no CDN config to change.
- Response schema: chose Pydantic `BaseModel` (installed with FastAPI) over a bare dict, per FEAT-1's criterion and the existing `schemas/` convention.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic model (`now: str`, `timezone: str`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning an aware UTC datetime per call, `SERVER_TIMEZONE`
- [B] backend/app/routers/server_time.py: `GET /api/time` router setting `Cache-Control: no-store`, `NO_STORE` constant
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware UTC, explicit offset, per-call freshness)
- [B] backend/tests/integration/test_server_time_integration.py: HTTP cycle tests for `GET /api/time` (shape, header, freshness, 405)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios per criterion
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import `server_time_router`, `app.include_router(server_time_router)` after the health router, one docstring line; nothing else in the file changes
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is in the custom routes

No dependency changes, so no lockfile entry. No project structure, run configuration, dependency or test infrastructure change, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: `get_server_time()` returns an aware datetime whose `utcoffset()` is zero, its `isoformat()` ends in `+00:00`, and two calls with a patched clock return the two clock values (computed per call, not cached at import).
  - Directory: backend/tests/unit/
  - Naming: test_server_time_service_unit.py; plus one new test in test_main_unit.py
- Integration tests: real HTTP cycle through the session `client` fixture (no database needed): 200 with the exact key set and `timezone == "UTC"`; `now` parses with `datetime.fromisoformat` and has a zero offset; `Cache-Control` header equals `no-store`; two consecutive calls return different `now`; POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. No criterion involves navigation or interaction through the UI; there is no UI for `/api/time` (`testing_standards.md` Section 6, fourth question asked per criterion).
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (POST is refused), in Gherkin; criterion 3's scenario names the deployed host as its precondition.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header of a router, asserted over a real HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is satisfied by the existence and pass of the router test itself |
| 3 | After deploy, the reproduction returns two different values (human, deployed environment) | Integration | `test_get_time_two_calls_return_different_now`, `test_get_time_sets_cache_control_no_store` | the edge cache exists only on the deployed environment, so no local tier can reproduce it; locally the test proves per-request freshness and the directive the CDN honours, and the deployed check is the human step in the Manual verification plan |

Supporting tests (not criterion-mapped, cover FEAT-1's shape now recreated): `test_get_time_returns_200_with_now_and_timezone`, `test_get_time_now_has_explicit_utc_offset`, `test_post_time_returns_405_method_not_allowed`, `test_get_server_time_returns_aware_utc_datetime`, `test_get_server_time_isoformat_has_explicit_offset`, `test_get_server_time_is_computed_per_call`, `test_create_app_registers_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running, When I request GET /api/time, Then the response header Cache-Control is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When I run the server time integration tests, Then the run passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; final check is human on the deployed host | Given the fix is deployed, When I call GET /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion has no UI; the observable check is the response header.
Prerequisites: backend running locally (`docker compose up` or `uv run --directory backend uvicorn app.main:app --port 8000`), reachable at `http://localhost:8000`.
1. In a terminal, run `curl -si http://localhost:8000/api/time` → status line `HTTP/1.1 200 OK`.
2. Read the headers of that same output → a line `cache-control: no-store` is present (header names are case-insensitive).
3. Read the body → JSON `{"now": "...+00:00", "timezone": "UTC"}`; `now` ends in `+00:00`.

### Criterion 2: A test asserts the header on the response
Prerequisites: a PostgreSQL container is not needed for these tests; `uv` installed.
1. From the repo root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
This criterion cannot be verified locally (no edge cache); it is checked against the deployed host after the merge reaches it.
Prerequisites: this fix is deployed; the deployed API host is known (replace `<deployed-host>` below).
1. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies print.
2. Compare the two `now` values → they differ (the second is about one second later).
3. Run `curl -sI https://<deployed-host>/api/time` → `cache-control: no-store` is present, and no CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) appears.

## Scope changes

- 2026-12-05 Recreates FEAT-1's GET /api/time slice instead of editing the router only: new backend/app/schemas/server_time.py, backend/app/services/server_time_service.py, backend/app/routers/server_time.py, backend/tests/unit/test_server_time_service_unit.py, backend/tests/integration/test_server_time_integration.py; modified backend/app/main.py, backend/tests/unit/test_main_unit.py. Reason: FEAT-1 is complete in the tracker but its code is absent from main at d9d3d1d3 (added by df56fd9e, removed by reset 2273b2b7), and Cache-Control: no-store cannot be set on a route that does not exist.
- 2026-12-05 Removed the unused `import os` from backend/app/main.py (the plan said nothing else in that file changes). Reason: the commit gate's lint row (`uv run ruff check`) runs on every changed file and refused main.py with F401 on that pre-existing import, so the registration could not be committed otherwise.
