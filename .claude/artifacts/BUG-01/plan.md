# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). **Its reproduction only runs on the deployed environment**: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> **Defect.** On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> **Reproduction (deployed only).** 1. `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` 2. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> **Acceptance criteria.** 1. `GET /api/time` responses carry `Cache-Control: no-store`. 2. A test asserts the header on the response. 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).
>
> **Notes.** Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
Tracker comments: the whole thread on ClickUp task 123k99cwybn was read (15 top-level comments in the page from start=1793303423593, start_id=1200230000115682, which ended the thread; no comment has replies; the main session read the newest 50 before that). Every comment starts with "mayker-dev:" (framework-authored PR-opened notes from earlier runs), so none is actionable and none is carried as a `Comment (tracker)` line. Count of actionable human comments: 0.

Merged since the last plan: n/a (fresh plan, no plan.md existed on main at 07d1ef9b; plan base is main at 07d1ef9b).

Assumption recorded (scope, not a comment): the item names `backend/app/routers/server_time.py` and says FEAT-1 is complete, but at 07d1ef9b that file, its schema and service, and its registration in `backend/app/main.py` are absent (the sandbox reset 07d1ef9b, and earlier c5a6e64, removed FEAT-1's code; the feature map row for BUG-01 says the same). A `Cache-Control` header cannot be set on an endpoint that does not exist, so this plan recreates FEAT-1's `GET /api/time` exactly to FEAT-1's own contract (200, `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, Pydantic schema, per-request `now`) and adds the header. No behaviour beyond FEAT-1's criteria and this item's criteria is added.

## Plan Overview
Backend only. Recreate the `GET /api/time` slice (router, schema, service) in the project's Router to Service layering, register the router in `backend/app/main.py`, and make the router set `Cache-Control: no-store` on every response so no shared cache (the deployed CDN) may store it. Tests: one unit test module for the clock service, one integration module that asserts the header, the shape and per-request freshness through the app's own test client, and one route-registration unit test in the existing `test_main_unit.py`. No frontend, no database, no new dependency.

**This item must edit `backend/app/main.py`** (one import and one `app.include_router(server_time_router)` line, plus the module docstring's list of registering items). TEST-09, planning concurrently, plausibly edits the same file; see `shared_risks.md`.

**Reproduction class (fix skill Section R1):** `deployed-only`.
Repro: deployed-only: `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` (source: item)
Reason: the edge cache (CDN) exists only on the deployed environment; locally nothing caches the response, so the item's own steps already return two different values before the fix and a local run cannot fail before it. Environment: the deployed environment the item names (`docs/DEVELOPMENT.md` has no row under `## Test environments`). The root cause (missing directive) is still pinned locally by the integration test on the header (criteria 1 and 2), which is the regression test, not the reproduction. The PR carries the `mayker:to-verify` label so the item lands in `to_verify` after merge.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`: returns the server's current UTC time; every response carries `Cache-Control: no-store`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["time"])`, handler `get_server_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = "no-store"` (held in a module constant `CACHE_CONTROL_NO_STORE`, with a comment saying why: the value changes on every request so no shared cache may store it) and returns `ServerTimeResponse(now=server_time_service.get_current_utc_time(), timezone="UTC")`. The service is called through its module (`server_time_service.get_current_utc_time`) so the integration test can monkeypatch it.
- Service layer (`backend/app/services/server_time_service.py`): `get_current_utc_time() -> datetime` returns `datetime.now(timezone.utc)`, read fresh on every call; never naive.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: AwareDatetime` and `timezone: Literal["UTC"]`, so a naive datetime is rejected and `now` always serialises with an explicit offset.
- Registration (`backend/app/main.py`): import `router as server_time_router` from `app.routers.server_time` and add `app.include_router(server_time_router)` after the existing three; extend the module docstring's list with "BUG-01 the server time router (restoring FEAT-1's endpoint)". CORS stays as is: `GET` is already allowed.
- Repository layer: none (no data access).
- Migrations: none.
- Conventions: each module carries the one-line module docstring naming the endpoint and the items, e.g. `"""Router for GET /api/time (FEAT-1, BUG-01)."""` (`.claude/project-standards.md` Documentation convention); every public function and class, test functions included, carries a docstring, because the commit gate runs `ruff check --select D101,D102,D103` on `backend/*.py`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: /api/time
- Request: no body, no parameters
- Response: 200, header `Cache-Control: no-store`, body `{"now": "2026-11-30T15:40:12.345678Z", "timezone": "UTC"}` (`now` is ISO 8601 with an explicit UTC offset, serialised by Pydantic from an aware datetime as `Z` or `+00:00`; it differs per request)
- Other methods: `POST /api/time` returns 405 (FastAPI default for an unregistered method)

## Technology Selection
- Cache directive: chose setting the header on FastAPI's injected `Response` in the one route over a custom middleware or a caching dependency, because a single route needs it and the framework already provides per-response headers; no new dependency.
- Clock: chose the standard library's `datetime.now(timezone.utc)` over any time library, because the standard library covers an aware UTC timestamp completely.
- Response schema: chose Pydantic's installed `AwareDatetime` and `Literal` over a hand-written validator, because the installed dependency already rejects naive datetimes.
- No other net-new component, module or dependency is introduced.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` router; sets `Cache-Control: no-store` on every response
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` (`now: AwareDatetime`, `timezone: Literal["UTC"]`)
- [B] backend/app/services/server_time_service.py: `get_current_utc_time()` returning an aware UTC datetime per call
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the clock service
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for the header, shape, freshness and 405
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring names BUG-01
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No lockfile changes: no dependency is added or removed. No `README.md` or `docs/DEVELOPMENT.md` change: the feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs navigation or interaction through the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `server_time_service.get_current_utc_time` (aware, offset zero, read fresh per call by patching the module's clock) and the app factory's route registration.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture (`backend/tests/conftest.py`); no database needed, the app's lifespan skips schema init when DATABASE_URL is unset. Asserts the `Cache-Control: no-store` header, the 200 shape with an offset-bearing `now` and `timezone == "UTC"`, per-request freshness (monkeypatch `app.services.server_time_service.get_current_utc_time` to return two distinct aware datetimes in turn, so no sleep is needed), and 405 on POST.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. The item has no UI and no criterion involves navigation or interaction; E2E Tests is ENABLED but no spec is written for this item.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus one edge case (POST returns 405, or the header is present on a second request too); criterion 3 is a deployed-environment scenario run by a human.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_server_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a router response header |
| 2 | A test asserts the header on the response | Integration | `test_get_server_time_sets_cache_control_no_store` | the criterion is the existence of that router test itself, which asserts the header on a real HTTP response |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_server_time_returns_fresh_now_per_request`, `test_get_server_time_returns_200_with_utc_now_and_timezone` | no UI exists; the deployed check itself is a human curl run (Manual verification plan, Repro deployed-only); locally the integration test pins per-request freshness |

Additional tests the builder writes (not criterion-mapped, required by the coverage rules): `test_get_current_utc_time_returns_aware_utc_datetime`, `test_get_current_utc_time_reads_clock_on_every_call`, `test_post_server_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running When a client requests GET /api/time Then the response header Cache-Control is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite When the server time integration tests run Then the header test passes |
| 3 | Deployed reproduction returns two different values | covered at Integration locally; deployed check is manual | Given the fix is deployed When GET /api/time is requested twice one second apart Then the two now values differ |

## Manual verification plan
None of the three criteria can be verified through the UI: the endpoint has no screen. The observable checks are the response header, the test run, and two deployed requests.

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally with `docker compose up -d --build` from the repository root; the backend answers on `http://localhost:8010`.
1. Run `curl -si http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a JSON body such as `{"now":"2026-11-30T15:40:12.345678Z","timezone":"UTC"}` whose `now` ends in `Z` or `+00:00`.
2. Run the same command a second time → the `cache-control: no-store` header is present again.

### Criterion 2: A test asserts the header on the response
Prerequisites: a checkout of the PR branch; `uv` installed.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_server_time_sets_cache_control_no_store` → it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response.

### Criterion 3: After deploy, the reproduction returns two different values
Prerequisites: the PR is merged and deployed; the deployed API host is known (no row exists yet in `docs/DEVELOPMENT.md` → `## Test environments`, so the tester uses the deployed host they were given).
1. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ (the second is about one second later).
2. Run `curl -sI https://<deployed-host>/api/time` → a `cache-control: no-store` header, and no CDN cache-hit header (for example no `x-cache: HIT` or `cf-cache-status: HIT`).
3. If both checks hold, remove the `mayker:to-verify` label from the item → the item may move to done; if the `now` values are identical, the defect persists and the item stays in `to_verify`.
