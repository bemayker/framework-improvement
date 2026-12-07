# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> On the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

Reproduction class: deployed-only. The defect needs the edge cache in front of the deployed API and cannot be reproduced locally; the local evidence is the response header, and criterion 3 is verified by a human after deploy.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Plan Overview
Backend-only fix on the `GET /api/time` endpoint, adding `Cache-Control: no-store` to every response so no intermediary cache stores it.

**Assumption, recorded rather than blocking (`user_story_alignment.md` Section 4):** FEAT-1 is `complete` in the tracker, but its code is absent from `main` at the plan base `9e3cd03` (no `backend/app/routers/server_time.py`, no `/api/time` route registered in `backend/app/main.py`; the sandbox reset removed it). The bug cannot be fixed on a route that does not exist, so this plan recreates FEAT-1's slice exactly as FEAT-1's tracker criteria define it, and no further: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema. It follows the existing version slice's layering (router, schema, service), the canonical modules `.claude/project-standards.md` names. Nothing beyond FEAT-1's shape and the header is added.

Layers touched: schema, service, router, app factory registration, unit and integration tests, UAT artifacts. No frontend, no database, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time` (router prefix `/api`, tag `time`), returns 200 with `ServerTimeResponse` and sets the response header `Cache-Control: no-store`. The header is set through FastAPI's injected `Response` parameter (`response.headers["Cache-Control"] = "no-store"`) inside the route, so it is on every response the route returns and is scoped to this route only, not app-wide middleware.
- Service layer: `backend/app/services/server_time_service.py` exposes `get_server_now() -> datetime`, returning `datetime.now(timezone.utc)`: timezone-aware, UTC, computed on every call, never cached. Constant `SERVER_TIMEZONE = "UTC"`.
- Schema: `backend/app/schemas/server_time.py` defines `ServerTimeResponse(BaseModel)` with `now: str` (ISO 8601 with explicit `+00:00` offset, produced by `datetime.isoformat()` on an aware datetime) and `timezone: str`.
- Router: `backend/app/routers/server_time.py` calls `get_server_now()` per request (imported by name into the router module so a test can patch `app.routers.server_time.get_server_now`), builds `ServerTimeResponse(now=..., timezone=SERVER_TIMEZONE)`.
- Registration: `backend/app/main.py` imports `router as server_time_router` and calls `app.include_router(server_time_router)` after the existing three; the module docstring gains one clause naming BUG-01's server time router. The CORS middleware and lifespan are untouched.
- Repository layer: none (no data access).
- Migrations: none.
- Every new module opens with a one-line docstring naming the work item, and every public function and class carries a docstring (the project's `docstrings` gate row).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-07T11:30:05.123456+00:00", "timezone": "UTC"}
```

- Any other method on `/api/time` returns 405 (FastAPI default; not new behaviour).

## Technology Selection
- Current UTC time: chose the standard library `datetime.now(timezone.utc)` over any time library; the stdlib covers an aware UTC timestamp and its ISO 8601 serialisation.
- Cache directive: chose FastAPI's injected `Response` header (an installed dependency) over a new middleware or a caching library; one header on one route needs neither.
- Response schema: chose Pydantic `BaseModel` (installed) over a bare dict, as FEAT-1 requires.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic model (`now`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_now()` returning an aware UTC datetime per call, `SERVER_TIMEZONE`
- [B] backend/app/routers/server_time.py: `GET /api/time` route, sets `Cache-Control: no-store`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for `get_server_now()`
- [B] backend/tests/integration/test_server_time_integration.py: router tests over the real HTTP cycle, including the header assertion
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios per criterion
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; docstring names the registration
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: `get_server_now()` in the service layer. Happy path (returns a `datetime` whose `tzinfo` is UTC and `utcoffset()` is zero), edge case (two consecutive calls are each freshly computed: patch the module's clock source to return two distinct instants and assert both are returned in order), error/robustness case (the returned value is never naive: `isoformat()` ends with `+00:00`). App factory: `/api/time` is registered.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through `TestClient` (the session `client` fixture in `backend/tests/conftest.py`; no database needed). 200 with the exact body keys and `timezone == "UTC"`, `now` parses with `datetime.fromisoformat` to an aware UTC value; `Cache-Control` header equals `no-store`; per-request freshness by patching `app.routers.server_time.get_server_now` with two distinct instants and asserting two calls return them (deterministic, no sleep); POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion requires navigation or interaction through the UI; the endpoint has no frontend consumer. No `e2e/tests/` spec is written.
- UAT scenarios: one scenario per criterion plus one edge case (a second request is not served from cache), written as API-level Given/When/Then; criterion 3 is a deployed-environment human check.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_get_time_returns_200_with_utc_now_and_timezone` | verifying it needs no navigation or interaction: it is a router response header |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | the criterion is the existence of a response-level test, which is a router integration test |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_computes_now_per_request`, `test_get_server_now_returns_fresh_value_per_call` | no UI is involved; the code-side guarantee (fresh per request, no-store) is tested here, and the deployed check is the human step in the Manual verification plan, since no test runner reaches the deployed edge cache |

Supporting tests (not mapped to a single criterion): `test_get_server_now_returns_aware_utc_datetime`, `test_get_server_now_isoformat_has_explicit_offset`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the API is running, When I GET /api/time, Then the response header Cache-Control is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When the server time integration tests run, Then they pass |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed check is manual | Given the fix is deployed, When I GET /api/time twice one second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
This criterion has no UI; the observable check is the response header.
Prerequisites: the backend runs locally (`docker compose up -d` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`), reachable at `http://localhost:8000`.
1. Run `curl -si http://localhost:8000/api/time` → status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-07T11:30:05.123456+00:00","timezone":"UTC"}`.
2. Check the body's `now` value → it ends in `+00:00` (explicit UTC offset), and `timezone` is `UTC`.

### Criterion 2: A test asserts the header on the response
Prerequisites: the repository checked out on the feature branch, `uv` installed.
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

### Criterion 3: After deploy, the reproduction returns two different values
This criterion can only be verified on the deployed environment, by a human, after the merge has been deployed.
Prerequisites: the merged fix is deployed; you know the deployed API host (substitute it for `{deployed-host}`).
1. Run `curl -si https://{deployed-host}/api/time` → status 200 and a `cache-control: no-store` header in the response (the CDN passes the origin's directive through).
2. Run `curl -s https://{deployed-host}/api/time; sleep 1; curl -s https://{deployed-host}/api/time` → two JSON bodies whose `now` values differ, by about one second.
3. Repeat step 2 once more → the `now` values differ again; identical values on either run mean the edge cache is still serving the response and the criterion fails.

## Scope changes

- 2026-12-07 Removed the unused `import os` from backend/app/main.py. Reason: the project's lint gate row (`ruff check`, F401) refuses any commit touching that file while the import remains.
