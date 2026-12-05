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
<!--
  First plan on main @ db7ed11a. The tracker thread was read in full:
  74 top-level comments over three pages (25, 25, 24), none with replies.
-->
Tracker comments: 74 read, 74 are framework notes (each starts with `mayker-dev:`), 0 human comments. Nothing overrides the description, so the description's three criteria stand as written.

Assumption (recorded, not blocking): FEAT-1 is `complete` in the tracker, but its code is absent from main at db7ed11a. No `backend/app/routers/server_time.py`, no schema, no route registered in `backend/app/main.py` (checked by reading `main.py` and listing the tracked backend files). The feature map row says the same: "BUG-01 must recreate backend/app/routers/server_time.py and register it in backend/app/main.py". This plan therefore restores the FEAT-1 contract, taken from FEAT-1's own tracker criteria and limited to them: `GET /api/time` returns 200 with `{"now": ISO 8601 UTC with explicit offset, "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema in `backend/app/schemas/`. Nothing beyond that contract and the header is added.

Reproduction class: deployed-only. Locally no edge cache sits in front of the API, so the stale-value symptom cannot be reproduced locally (prior runs classed it the same way, and the item carries the `mayker:to-verify` tag). What can be observed locally is the cause: the `Cache-Control` header, readable with `curl -si`. Criterion 3 is the human check on the deployed environment after merge; `docs/DEVELOPMENT.md` → Test environments names no deployed host yet, so the PR's Test section reads `Deployed: not configured`.

Merged since the last plan: n/a (fresh plan on main @ db7ed11a; the old remote branch for this item predates the sandbox reset and is not a base for this plan).

## Plan Overview
Backend only. Restore the FEAT-1 server-time slice (schema, service, router, registration in the app factory) and make the router set `Cache-Control: no-store` on every `GET /api/time` response, so no shared cache (CDN, edge, proxy) or browser stores it. Router, service and schema follow the existing version slice (`routers/version.py`, `services/version_service.py`, `schemas/version.py`). Tests: unit for the service and schema serialisation, integration for the HTTP cycle including the header, plus one route-registration assertion in the app-factory unit test.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time and sets `Cache-Control: no-store` on the response.
- Service layer: `backend/app/services/time_service.py` → `get_server_time() -> datetime`, returning `datetime.now(timezone.utc)` on every call (timezone-aware, never naive, never cached at import time).
- Schema: `backend/app/schemas/server_time.py` → `ServerTimeResponse(now: datetime, timezone: Literal["UTC"])`. Pydantic serialises an aware UTC datetime as ISO 8601 with an explicit offset (`Z` suffix), which satisfies FEAT-1's "explicit offset, never naive".
- Router: `backend/app/routers/server_time.py` → `APIRouter(prefix="/api", tags=["time"])`, handler takes FastAPI's `Response` parameter and sets `response.headers["Cache-Control"] = "no-store"` before returning `ServerTimeResponse(now=get_server_time(), timezone="UTC")`. The constant `NO_STORE = "no-store"` lives in the router module so the test imports nothing magic.
- App factory: `backend/app/main.py` imports and `include_router`s the time router; module docstring gains one line naming FEAT-1 and BUG-01.
- Repository layer: none (no data access).
- Migrations: none.
- No CORS change: the existing middleware already allows `GET`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters
- Response: 200, header `Cache-Control: no-store`, body
  ```json
  {"now": "2026-12-05T10:15:30.123456Z", "timezone": "UTC"}
  ```
- Other methods: 405 (FastAPI default; a `HEAD` request is also 405 on this route, so the manual checks use `curl -si`, a GET).

## Technology Selection
- Cache directive: chose FastAPI's per-route `Response` parameter (installed dependency) over a new middleware or a cache-control library, because one header on one route needs no app-wide mechanism and nothing new to install.
- Current time: chose the standard library's `datetime.now(timezone.utc)` over any date library, because the stdlib returns an aware UTC datetime directly.
- Response schema: chose Pydantic `BaseModel` (installed with FastAPI) over a bare dict, as FEAT-1's criteria require.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (FEAT-1 contract restored)
- [B] backend/app/services/time_service.py: `get_server_time()` returning an aware UTC datetime per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_time_service_unit.py: unit tests for the service and the schema's serialisation
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests, header assertion, per-request freshness, 405
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the server-time router; docstring line naming FEAT-1 and BUG-01
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route`

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the change adds one route and changes no project structure, run configuration, dependency or test infrastructure, and neither file lists endpoints. No E2E spec: no criterion needs browser navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `get_server_time()` returns an aware datetime with UTC offset zero; successive calls are evaluated per call (clock monkeypatched to two distinct instants); `ServerTimeResponse` serialises `now` with an explicit offset and rejects a `timezone` other than `UTC`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture (TestClient, no database needed): 200 with the contract shape; `Cache-Control` header equals `no-store`; two requests with the service clock monkeypatched to two instants return two different `now` values (no `sleep`); `POST /api/time` returns 405. Plus `test_create_app_registers_time_route` in the existing app-factory unit test.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E is ENABLED, but no criterion involves navigation or interaction through the UI; the endpoint has no frontend consumer.
  - Directory: e2e/tests/
  - File: none (would be BUG-01_server_time_edge_cache.spec.ts)
- UAT scenarios: one scenario per criterion plus one edge case (a non-GET method returns 405), Gherkin only, no step definitions.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store`. | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header on a router, asserted on the real HTTP cycle |
| 2 | A test asserts the header on the response. | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of a passing router test that reads the header |
| 3 | After deploy, the reproduction above returns two different values (verified by a human on the deployed environment). | Integration | `test_get_time_now_differs_between_requests`, `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: locally the per-request freshness and the no-store directive the CDN obeys are asserted on the HTTP cycle; the deployed confirmation is a human curl check after merge (`to_verify`), which no browser spec could perform either |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store`. | covered at Integration, see Criterion coverage | Given the API is running, When a client sends `GET /api/time`, Then the response status is 200 and the `Cache-Control` header is `no-store` |
| 2 | A test asserts the header on the response. | covered at Integration, see Criterion coverage | Given the backend test suite, When the server-time integration tests run, Then the header test passes |
| 3 | After deploy, the reproduction above returns two different values. | covered at Integration, see Criterion coverage; deployed check is manual | Given the deployed environment, When a client requests `GET /api/time` twice one second apart, Then the two `now` values differ |

## Manual verification plan
<!--
  No criterion is verifiable through the UI: the endpoint has no frontend
  consumer. Each block gives the observable check instead.
-->
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Not verifiable through the UI (a response header on a backend route with no frontend consumer); the observable check is the header itself.
Prerequisites: the stack is running locally (`docker compose up -d`), backend reachable at `http://localhost:8010` (the compose default; use the backend port your handover reports if it differs).
1. In a terminal, run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers of that same output → a line `cache-control: no-store` is present.
3. Read the body of that same output → JSON shaped `{"now":"2026-12-05T10:15:30.123456Z","timezone":"UTC"}`, where `now` ends in `Z` (an explicit UTC offset) and `timezone` is `UTC`.

### Criterion 2: A test asserts the header on the response
Not verifiable through the UI; the observable check is the test run.
Prerequisites: repository checked out on the branch, `uv` installed.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` → it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response.

### Criterion 3: After deploy, the reproduction returns two different values
Not verifiable through the UI, and not reproducible locally (no edge cache); this is the human check on the deployed environment after merge, while the item sits in To verify.
Prerequisites: the merged change is deployed; you know the deployed API host (not yet recorded in `docs/DEVELOPMENT.md` → Test environments).
1. Run `curl -si https://<deployed-host>/api/time` → status 200 and a `cache-control: no-store` header (if the CDN rewrites it, the header still must not carry a `max-age` above 0).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ by roughly one second.
3. Optionally read `age` or `x-cache` headers from step 1 → no `age` header above 0 and no cache-hit marker (e.g. `x-cache: HIT`) on the response.
4. If both `now` values in step 2 are identical, the check fails: record it on the item so it is re-opened.
