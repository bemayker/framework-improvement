# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). Its reproduction only runs on the deployed environment: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> Defect: on the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> Notes: backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Re-Plan Feedback
<!-- First plan on this branch for this run. Feedback sources checked: tracker comments (all pages), no PR review comments (no plan PR exists yet), no merged-since notice in the dispatch. -->
Tracker comments: 67 read across 3 pages (25, 25, 17; the last page under 25 ends the read), none with replies (every `reply_count` is 0). Every one starts with `mayker-dev:` (automated "PR opened for BUG-01" notes from earlier runs), so no human comment exists to carry and none overrides the description.
Ingestion note (dispatch, not a comment): FEAT-1's code is absent from main at plan base 6a8a8182. Checked: `backend/app/routers/server_time.py`, any `server_time` schema or service, and any `/api/time` route are absent from `backend/app` and `backend/tests`. This plan therefore recreates the `/api/time` slice as net-new, to FEAT-1's own acceptance criteria (read from the tracker, task 123k99ctzxk), and adds the `Cache-Control: no-store` directive this defect asks for.
Stale `mayker:to-verify` tag on the item: ignored for planning, per the dispatch.

## Plan Overview
Backend only. Recreate FEAT-1's `GET /api/time` endpoint (schema, service, router, registration in `backend/app/main.py`) in the TEST-05 version slice's layered shape, and make the router set `Cache-Control: no-store` on every response so an edge cache in front of the API never stores it. No database, no frontend, no external API.

Recreated FEAT-1 contract (FEAT-1 acceptance criteria): 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`; `now` computed per request, timezone-aware UTC, never naive; body defined by a Pydantic schema in `backend/app/schemas/`.

Assumptions (recorded, not blocking):
- The header is set in the router on the injected `Response` object, scoped to this one route. A global middleware would change every endpoint's caching, which no criterion asks for.
- `now` is serialised with `datetime.isoformat()` on an aware UTC datetime, giving the `+00:00` offset form. Pydantic v2 would serialise a UTC `datetime` field as `Z`; `+00:00` is the unambiguous "explicit offset" FEAT-1 names, so the schema field is a `str` filled from `isoformat()`.
- Criterion 3 is a deployed-environment human check. `docs/DEVELOPMENT.md` → Test environments has no row, so no deployed host is named; the manual step names it as `<deployed-host>`. Locally it is covered by an integration test that two requests return different `now` values (no app-layer caching), and the header test is what makes the deployed result hold.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; and this item has no UI).

## Backend Plan
- Endpoints: `GET /api/time`, reports the server's current UTC time, response header `Cache-Control: no-store`.
- Service layer: `backend/app/services/server_time_service.py`, `get_server_time() -> datetime` returning `datetime.now(timezone.utc)` (aware, computed per call).
- Router: `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["server-time"])`, handler `get_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = "no-store"` and returns `ServerTimeResponse(now=get_server_time().isoformat(), timezone="UTC")`. The service is called through the module (`server_time_service.get_server_time()`) so a test can monkeypatch it.
- Schema: `backend/app/schemas/server_time.py`, `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: Literal["UTC"]`.
- Registration: `backend/app/main.py` imports `server_time` router and adds `app.include_router(server_time_router)`; module docstring names BUG-01 (recreating FEAT-1's route).
- Repository layer: none (no data access).
- Migrations: none.
- Docstrings: module docstring naming the work item, plus docstrings on public functions and classes (`project-standards.md` Gate `docstrings` row, D101/D102/D103).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-04T10:21:05.123456+00:00", "timezone": "UTC"}
```

- Other methods: FastAPI's default 405 (no new handling).

## Technology Selection
- Cache directive on the response: chose FastAPI's injected `Response` parameter and a plain header assignment over a caching middleware or a new dependency, because the framework already installed covers it in one line and only this route needs it.
- Current time in UTC: chose the standard library `datetime.now(timezone.utc)` and `isoformat()` over any date library, because the stdlib produces an aware ISO 8601 value with an explicit offset.
- Response schema: chose Pydantic `BaseModel` (installed with FastAPI) over a bare dict, as FEAT-1 requires a schema.
- No new dependency is added, so no lockfile changes.

## File Manifest
<!-- Phase tags: [B] backend, [G] UAT artifacts. No [A], [C], [D] or [0S] work: no frontend, no external API, no E2E-tier criterion, not the scaffold item. -->
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning an aware UTC datetime per call
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `get_server_time()`
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for `GET /api/time`, including the header
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and register the server time router; docstring names BUG-01
- [B] backend/tests/unit/test_main_unit.py: assert `/api/time` is registered
No lockfile changes: no dependency is added or changed.
No `README.md` or `docs/DEVELOPMENT.md` change: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `get_server_time()` returns an aware datetime whose `utcoffset()` is zero (happy path); `isoformat()` ends with `+00:00` (edge: never naive, never `Z`); two calls with a patched clock return different values (per-call freshness, no module-level caching).
  - Directory: backend/tests/unit/
  - Naming: test_server_time_service_unit.py; plus one test added to test_main_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture: 200 and body shape; `Cache-Control` header equals `no-store`; `now` parses with `datetime.fromisoformat` and has a zero, non-None offset; two requests with `server_time_service.get_server_time` monkeypatched to return successive distinct datetimes return different `now` values (no caching in the app layer); `POST /api/time` returns 405. No database needed, so these never skip on a missing `DATABASE_URL`.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, asked per criterion); the endpoint has no frontend consumer.
  - Directory: e2e/tests/ (no spec for this item)
  - File: none
- UAT scenarios: one scenario per criterion plus an edge case (`POST /api/time` is refused), API-level wording, no E2E duplication.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is the existence of a router-level header assertion |
| 3 | After deploy, two requests a second apart return different `now` values (human, deployed) | Integration | `test_get_time_two_requests_return_different_now`, `test_get_server_time_returns_fresh_value_per_call` | verifying it needs no navigation or interaction, and the edge cache exists only on the deployed host; locally the tests prove no app-layer caching and the header that tells the CDN not to store, and the deployed check is the human step in the Manual verification plan |

Supporting tests (FEAT-1 contract recreated, not criterion rows): `test_get_server_time_returns_aware_utc_datetime`, `test_get_server_time_isoformat_has_explicit_offset`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the API is running, When a client GETs /api/time, Then the response has header Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server time integration tests run, Then they pass |
| 3 | Deployed: two calls a second apart differ | covered at Integration, see Criterion coverage; deployed check is manual | Given the fix is deployed, When a client GETs /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
<!-- No UI: each criterion is verified on the HTTP response. Local backend port is 8010 (docker-compose.yml). -->
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is up locally (`docker compose up -d --build` from the repo root), backend reachable on `http://localhost:8010`.
1. Run `curl -si http://localhost:8010/api/time` → status line `HTTP/1.1 200 OK`; the headers include `cache-control: no-store`.
2. Read the body of the same response → JSON with `now` ending in `+00:00` (for example `2026-12-04T10:21:05.123456+00:00`) and `"timezone":"UTC"`.

### Criterion 2: A test asserts the header on the response
Prerequisites: a PostgreSQL is not required for these tests; `uv` installed.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, two requests a second apart return different `now` values
Prerequisites: the merged fix is deployed; you know the deployed API host (`docs/DEVELOPMENT.md` → Test environments has no row yet, so ask the deployer for `<deployed-host>`).
1. Run `curl -si https://<deployed-host>/api/time` (a GET; do not use `curl -I`, a HEAD gets 405 from this route) → 200, header `cache-control: no-store`; note the `now` value.
2. Wait one second, then run `curl -si https://<deployed-host>/api/time` again → 200 with a `now` value later than the one noted in step 1. Two identical values mean the edge cache still serves the response: the defect is not fixed.
3. Optional, where the CDN adds one: read the `age` or `x-cache` header on both responses → no cache hit reported (`age` absent or 0, `x-cache` not `HIT`).
