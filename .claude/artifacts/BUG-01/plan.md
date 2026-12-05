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
- Comment (tracker): every comment on ClickUp task 123k99cwybn is an automated PR-opened note from an earlier run → Addressed by: not acted on, because none carries a requirement or correction (dispatch prompt: "none actionable").

## Plan Overview
Backend-only defect fix, plus a recreation of its precondition.

**Assumption (scope change, recorded here per `user_story_alignment.md`):** the item says "FEAT-1 is complete" and points at `backend/app/routers/server_time.py`, but that file, its schema and its registration are absent from `main` after the sandbox reset (verified: no `server_time` or `/api/time` reference anywhere under `backend/`, `frontend/src/` or `e2e/tests/`). The header cannot be added to a route that does not exist, so this plan recreates the `GET /api/time` slice exactly as FEAT-1's tracker acceptance criteria define it, and nothing beyond them:
- `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- `now` is computed per request, serialised in UTC with an explicit offset (`+00:00`), never naive.
- The body is a Pydantic schema in `backend/app/schemas/`, not a bare dict.

Then the fix itself: the route sets `Cache-Control: no-store` on every response, which tells the CDN (and any browser) not to store it, so each request reaches the origin and gets a fresh `now`.

Layers, following the existing TEST-05 version slice (router, schema, service): `routers/server_time.py` → `services/time_service.py` → stdlib `datetime`. No repository, no database, no migration. Registered in `backend/app/main.py` beside the version, notes and health routers.

Criterion 3 is only observable on the deployed environment (there is no edge cache locally). The plan covers it locally by the header test plus a per-request freshness test, and leaves the deployed reproduction to the human `to_verify` step the item's `mayker:to-verify` tag routes it to.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; every response carries `Cache-Control: no-store`.
- Router (`backend/app/routers/server_time.py`): `APIRouter(prefix="/api", tags=["time"])`, same shape as `routers/version.py`. The handler takes FastAPI's injected `response: Response` parameter, sets `response.headers["Cache-Control"] = "no-store"`, and returns `ServerTimeResponse(now=current.isoformat(), timezone="UTC")` with `response_model=ServerTimeResponse`. The header is set in the handler and not as app-wide middleware: the defect and its criterion are about this one route, and a global no-store would change caching for `/api/version` and `/api/health` too (gold plating, and BUG-06 owns the health route's header).
- Service layer (`backend/app/services/time_service.py`): one function, `get_current_time() -> datetime`, returning `datetime.now(timezone.utc)`, a timezone-aware value computed on every call. Kept in its own module so the unit tier can test awareness and per-call freshness without HTTP.
- Schema (`backend/app/schemas/server_time.py`): `ServerTimeResponse(BaseModel)` with `now: str` and `timezone: Literal["UTC"]`. `now` is a string produced by `datetime.isoformat()` so the wire format is `2026-12-05T16:42:21.123456+00:00` (explicit offset). Typing it as `datetime` would let Pydantic v2 serialise UTC as a trailing `Z`; FEAT-1 asks for an explicit offset, so the router owns the format.
- Registration (`backend/app/main.py`): import `router as server_time_router` and `app.include_router(server_time_router)` after the health router; extend the module docstring's list of registering features with FEAT-1 and BUG-01.
- Repository layer: none (no data access).
- Migrations: none.
- Documentation convention (`.claude/project-standards.md`): each new module gets a docstring naming the work item (FEAT-1 for the recreated slice, BUG-01 for the header), and every function a one-line docstring, which the `docstrings` gate row checks.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: none (no query, no body)
- Response: 200, header `Cache-Control: no-store`, body:

```json
{"now": "2026-12-05T16:42:21.123456+00:00", "timezone": "UTC"}
```

- Errors: `POST /api/time` answers 405 (FastAPI default for a GET-only route); no other error path exists.

## Technology Selection
- Current UTC time (`time_service.get_current_time`): chose the stdlib `datetime.now(timezone.utc)` over any time library (none installed, none needed), because the stdlib returns an aware UTC value directly.
- `Cache-Control` header: chose FastAPI's own `Response` parameter in the handler over a middleware or a new dependency, because one route needs one header and the installed framework sets it in one line.
- ISO 8601 serialisation: chose stdlib `datetime.isoformat()` over a Pydantic `datetime` field with a custom serializer, because `isoformat()` on an aware UTC value already yields the `+00:00` offset FEAT-1 requires.
- Response schema: built here with the installed Pydantic `BaseModel`; no stdlib or native alternative is the project's convention for response bodies (`schemas/version.py`).
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/routers/server_time.py: `GET /api/time` router, sets `Cache-Control: no-store`, returns `ServerTimeResponse`
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` with `now: str` (ISO 8601, `+00:00`) and `timezone: Literal["UTC"]`
- [B] backend/app/services/time_service.py: `get_current_time()` returning `datetime.now(timezone.utc)`
- [B] backend/tests/unit/test_time_service_unit.py: unit tests for `get_current_time` (aware UTC, per-call freshness, isoformat offset)
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests for `GET /api/time` (shape, offset, `Cache-Control: no-store`, two calls differ, 405 on POST)
- [G] e2e/uat/scripts/BUG-01_server_time_edge_cache_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/BUG-01/uat_script.md: copy of the manual UAT script build-feature Section 14 step 3 writes
- [G] e2e/uat/scenarios/BUG-01_server_time_edge_cache.feature: Gherkin scenarios (UAT Generation ENABLED)

### Modified files
- [B] backend/app/main.py: import and `include_router` the server time router; docstring names FEAT-1 and BUG-01
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency manifest changes, so no lockfile entry (`backend/uv.lock` and `frontend/package-lock.json` untouched). No README.md or docs/DEVELOPMENT.md change: a new endpoint changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `time_service.get_current_time` returns an aware datetime whose `utcoffset()` is zero (happy path); two successive calls are not equal and the second is not earlier (edge case: per-call, never cached at import); `isoformat()` of the result ends in `+00:00` and never yields a naive string (error-shape guard). Plus one app-factory test that `/api/time` is registered.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_time_service_unit.py`, existing `test_main_unit.py`)
- Integration tests: real HTTP cycle through `TestClient` on the shared `client` fixture (no database needed, like the version endpoint): 200 with the exact body keys and `timezone == "UTC"`; `now` parses with `datetime.fromisoformat` to an aware value with zero offset and ends in `+00:00`; the `Cache-Control` header equals `no-store`; two consecutive requests return different `now` values (microsecond resolution makes two requests differ without any sleep); `POST /api/time` returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted for any criterion: the item has no UI, and E2E that calls the API directly is a router integration test (`testing_standards.md` anti-patterns). No spec file is created.
  - Directory: e2e/tests/
  - File: none for this item
- UAT scenarios: one scenario per criterion plus an edge case (POST is rejected), verified with curl against the backend, not a browser.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` responses carry `Cache-Control: no-store` | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: it is a response header on a router, read off the HTTP cycle |
| 2 | A test asserts the header on the response | Integration | `test_get_time_sets_cache_control_no_store` | verifying it needs no navigation or interaction: the criterion is satisfied by the existence and pass of this router test |
| 3 | After deploy, the reproduction returns two different values (human, deployed) | Integration | `test_get_time_two_calls_return_different_now`, `test_get_time_returns_200_with_utc_now_and_timezone`, `test_get_current_time_is_computed_per_call` | verifying it needs no UI; the deployed check needs the real CDN, which no automated tier here reaches, so locally the tier proves per-request freshness and the header that stops the CDN storing it, and the deployed reproduction stays the human `to_verify` step |

Supporting tests that cover the recreated FEAT-1 slice rather than a BUG-01 criterion: `test_get_current_time_returns_aware_utc`, `test_get_current_time_isoformat_has_explicit_offset`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` carries `Cache-Control: no-store` | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/time, Then the response header Cache-Control is no-store |
| 2 | A test asserts the header | covered at Integration, see Criterion coverage | Given the backend test suite, When I run the server time integration tests, Then the run passes |
| 3 | Deployed reproduction returns two different values | covered at Integration locally; deployed check is manual | Given the fix is deployed behind the CDN, When I request GET /api/time twice a second apart, Then the two now values differ |

## Manual verification plan
### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
Prerequisites: the stack is running locally (`docker compose up -d` from the repo root), backend reachable at `http://localhost:8010`.
1. In a terminal, run `curl -si http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK`.
2. Read the response headers in that output → a header line `cache-control: no-store` is present (header names are case-insensitive).
3. Read the body at the end of the output → JSON of the form `{"now":"2026-12-05T16:42:21.123456+00:00","timezone":"UTC"}`, with `now` ending in `+00:00` and `timezone` exactly `UTC`.
4. Run `curl -si -X POST http://localhost:8010/api/time` → the status line reads `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: a test asserts the header on the response
Prerequisites: backend dependencies installed (`uv sync --directory backend`).
1. From the repo root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` → it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response.

### Criterion 3: after deploy, the reproduction returns two different values
Not verifiable locally (no edge cache in front of the local backend); this is the human `to_verify` step after the merge has deployed.
Prerequisites: the merged fix is deployed; you know the deployed host.
1. Run `curl -si https://<deployed-host>/api/time` → 200, and a `cache-control: no-store` header is present in the response the CDN returns.
2. Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` → two JSON bodies are printed.
3. Compare the two `now` values → they differ, the second roughly one second later than the first. Identical values mean the CDN is still caching: record the CDN's own cache header (for example `age` or `x-cache: HIT`) from step 1's output in the verification note.

## Scope changes

- 2026-12-05 Removed the unused `import os` from backend/app/main.py, which the plan did not list. Reason: `ruff check` (the commit gate's lint row) fails on this pre-existing F401 in any changed file, and main.py is a Phase B file.
