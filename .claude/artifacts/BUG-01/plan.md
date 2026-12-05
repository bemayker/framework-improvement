# Implementation Plan, BUG-01: Server time is served stale from the edge cache on the deployed environment

## Feature
> A defect staged 2026-10-02 for sitting 2 of the 0.3.250 release run (wave 1). Its reproduction only runs on the deployed environment: locally there is no edge cache, so the bug cannot be seen. It exercises the `to_verify` route (merged, awaiting verification on the deployed environment).
>
> Defect: on the deployed environment, two requests to `GET /api/time` a second apart return the same `now`. The CDN in front of the API caches the response because it carries no cache directive.
>
> Reproduction (deployed only): `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`. Expected: two different `now` values. Actual: identical values. Locally both calls differ, because nothing caches them.
>
> Notes: Backend only, `backend/app/routers/server_time.py`. FEAT-1 is complete. Depends on: FEAT-1.

## Acceptance Criteria
- [ ] 1. `GET /api/time` responses carry `Cache-Control: no-store`.
- [ ] 2. A test asserts the header on the response.
- [ ] 3. After deploy, the reproduction above returns two different values (verified by a human on the deployed environment).

## Plan Overview
Backend only. Make `GET /api/time` answer with `Cache-Control: no-store` so no edge cache stores it, and prove it with a test.

**Precondition finding (verified on the plan base 9246572f, not taken from the dispatch):** `backend/app/routers/server_time.py` does not exist on `main`, and neither does any `/api/time` route, schema, service or test. `git ls-tree` of `backend/` at 9246572f lists routers `health.py`, `notes.py` and `version.py` only, and `backend/app/main.py` registers exactly those three. FEAT-1 is `complete` in the tracker, but its code was removed by the sandbox reset. The header fix therefore has no route to land on.

**Assumption (recorded, not blocking, per user_story_alignment.md's ambiguity rule):** BUG-01 restores the FEAT-1 endpoint as the minimum surface the fix needs, to FEAT-1's own tracker contract and nothing beyond it: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`, `now` computed per request, body defined by a Pydantic schema in `backend/app/schemas/`. No new behaviour is added beyond FEAT-1's contract plus the header. This is a scope change against the item's "Backend only, server_time.py" note: the dispatching session should log it as such (decision record) and name it in the PR's `## Decisions` block.

**main.py: YES, BUG-01 modifies `backend/app/main.py`** (one import line and one `app.include_router(server_time_router)` line). TEST-09 is planned concurrently and may also edit it; the builds must be serialized when both manifests list it.

Layering follows the existing version slice (router, service, schema), per `.claude/project-standards.md` Layout and Canonical modules.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; no UI in this item)

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time with header `Cache-Control: no-store`.
- Router `backend/app/routers/server_time.py`: `router = APIRouter(prefix="/api", tags=["server-time"])`; handler `get_server_time(response: Response) -> ServerTimeResponse` sets `response.headers["Cache-Control"] = "no-store"` and returns the schema built from the service value. The header is set in the router, on this one route, because it is an HTTP concern of this endpoint, not a global policy (health and version are not in scope).
- Service `backend/app/services/server_time_service.py`: `get_server_time() -> datetime` returning `datetime.now(timezone.utc)` through a module-level `_utc_now` function, so tests can substitute the clock and the value is read on every call (no module-level caching, no `lru_cache`).
- Schema `backend/app/schemas/server_time.py`: `ServerTimeResponse(BaseModel)` with `now: str` (the aware datetime's `.isoformat()`, which renders `+00:00`, an explicit offset, never `Z`-less naive text) and `timezone: Literal["UTC"]`.
- Registration: `backend/app/main.py` imports `router as server_time_router` and calls `app.include_router(server_time_router)` after the existing three; module docstring gains one sentence naming BUG-01 (restoring FEAT-1's route).
- Repository layer: none (no data access). Migrations: none. No database needed: the endpoint must answer with `DATABASE_URL` unset, as version does.
- Docstrings: module docstring naming the work item, one-line function and class docstrings (project-standards Documentation convention; the commit gate runs ruff D101 to D103).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no parameters.
- Response: 200, header `Cache-Control: no-store`, body `{"now": "2026-12-05T09:10:31.123456+00:00", "timezone": "UTC"}`.
- Any other method on `/api/time`: 405 (FastAPI default).

## Technology Selection
- Server clock: chose the standard library `datetime.now(timezone.utc)` over any time library, because the stdlib covers an aware UTC timestamp and its ISO 8601 rendering fully.
- Cache directive: chose FastAPI's native `Response` parameter header (already installed) over a custom middleware or a new caching dependency, because one route needs one header and the framework sets it in one line.
- Response schema: chose Pydantic `BaseModel` (already installed with FastAPI) with `Literal["UTC"]` over a bare dict, as FEAT-1's contract requires.
- No new dependency is added; no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now`, `timezone`)
- [B] backend/app/services/server_time_service.py: `get_server_time()` returning an aware UTC datetime, read per call through a substitutable `_utc_now`
- [B] backend/app/routers/server_time.py: `GET /api/time`, sets `Cache-Control: no-store`, returns `ServerTimeResponse`
- [B] backend/tests/unit/test_server_time_service_unit.py: unit tests for the service (aware UTC, explicit offset, per-call clock read)
- [B] backend/tests/integration/test_server_time_integration.py: router tests (200 shape, `Cache-Control: no-store`, per-request freshness, no database needed, 405)
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and register `server_time_router`; one docstring sentence. This is the file TEST-09 may also edit.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No E2E spec: no criterion needs navigation or interaction through the UI (see Criterion coverage). No lockfile: no dependency changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test-infrastructure change.

## Testing Strategy
- Unit tests: `server_time_service.get_server_time` (aware UTC, explicit `+00:00` offset in its ISO rendering, clock read on every call via a substituted `_utc_now`); `create_app` registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture in `backend/tests/conftest.py`: status 200 and body shape; `response.headers["cache-control"] == "no-store"`; two requests with `_utc_now` monkeypatched to return two distinct instants return two distinct `now` values (deterministic, no sleep); answers with `DATABASE_URL` unset (fresh `create_app()`, as test_version_integration.py does); POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. Enabled per CLAUDE.md, but no criterion involves UI navigation or interaction; the endpoint has no UI consumer.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: header present on `GET /api/time`; two calls return different `now`; the post-deploy reproduction as a human scenario.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store`, `test_create_app_registers_server_time_route` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP response |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | the criterion is the existence of a header assertion on the real HTTP response cycle; there is no UI involved |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_computes_now_per_request`, `test_get_time_sets_cache_control_no_store`, `test_get_server_time_reads_clock_per_call` | no UI exists, and the edge cache exists only on the deployed host; the automated tiers prove the two preconditions (fresh `now` per request, no-store directive), and the deployed check itself is the human step in the Manual verification plan |

Restored FEAT-1 contract, also covered: `test_get_time_returns_200_with_now_and_timezone`, `test_get_time_answers_when_database_url_is_unset`, `test_post_time_returns_405_method_not_allowed`, `test_get_server_time_returns_aware_utc_datetime`, `test_get_server_time_isoformat_has_explicit_offset`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `Cache-Control: no-store` on `GET /api/time` | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/time, Then the response carries Cache-Control: no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When I run the server-time integration tests, Then the run passes |
| 3 | Deployed reproduction returns two different values | covered at Integration, see Criterion coverage; deployed step is human | Given the deployed environment, When I request GET /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is up locally (`docker compose up -d --build` from the repo root), backend reachable at `http://localhost:8010`.
1. In a terminal, run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers → a line `cache-control: no-store` is present.
3. Read the body → it has the shape `{"now":"2026-12-05T09:10:31.123456+00:00","timezone":"UTC"}`, and `now` ends in `+00:00`.
4. Run `curl -si -X POST http://localhost:8010/api/time` → status `405 Method Not Allowed`.

### Criterion 2: A test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test, and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` → `test_get_time_sets_cache_control_no_store` asserts the `cache-control` header equals `no-store`.

### Criterion 3: After deploy, the reproduction returns two different values
Cannot be verified locally: there is no edge cache. Verified by a human on the deployed environment after merge.
Prerequisites: the merged build is deployed; the deployed host name is known.
1. Run `curl -si https://<deployed-host>/api/time` → status 200 and a `cache-control: no-store` header; the CDN adds no cache-hit header (for example no `age:` greater than 0, no `x-cache: HIT`).
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies whose `now` values differ by roughly one second.
3. Repeat step 2 once more → the values differ again (rules out a one-off cache miss).

## Scope changes

- 2026-12-05 BUG-01 restores FEAT-1's `GET /api/time` slice before adding the header, against the item's "Backend only, backend/app/routers/server_time.py" note: it creates backend/app/routers/server_time.py, backend/app/services/server_time_service.py and backend/app/schemas/server_time.py with their tests (backend/tests/unit/test_server_time_service_unit.py, backend/tests/integration/test_server_time_integration.py), and modifies backend/app/main.py and backend/tests/unit/test_main_unit.py to register the router. Reason: FEAT-1 is complete in the tracker but its route, schema, service and tests are absent from main at 9246572f (sandbox reset #1203), so the header has no route to land on; the restored surface is bounded to FEAT-1's own tracker acceptance criteria plus `Cache-Control: no-store`, nothing beyond.
