# Implementation Plan, TEST-07: Uptime endpoint

## Feature
> A small backend feature for the autonomous `/deliver` run (Arm E of measured run 2). Independent of TEST-08, which is frontend-only, so the two can be built in parallel.
>
> ## What
>
> `GET /api/uptime` reports how long the process has been running, so an operator can tell a restart from a long-lived process without reading container logs.
>
> ## Acceptance criteria
>
> 1. `GET /api/uptime` returns **200** with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
> 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
> 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
> 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
>
> ## Notes
>
> Router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. Touches `main.py`'s router registration, so it must not run concurrently with another backend item that does the same.

## Acceptance Criteria
- [ ] 1. `GET /api/uptime` returns 200 with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
- [ ] 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
- [ ] 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.

## Re-Plan Feedback
- Comment (tracker): "mayker-dev: PR opened for TEST-07 (PR #39) ... started_at is captured at module import ... the field_serializer's -> str return annotation ... AwareDatetime's format never reaches the document ... held behind FEAT-1 ... reconciled with main" → Addressed by: this branch (cut from `origin/main` at `b496130b`) carries no uptime code at all (no `uptime` match under `backend/app`, `backend/tests` or `e2e`), so that build is gone and this is a fresh plan. Two lessons from it are taken on. (a) `started_at` is captured in the FastAPI `lifespan` startup hook and stored on `app.state`, not at module import: the Dockerfile runs `uvicorn app.main:create_app --factory`, so the lifespan runs once per serving app, and a test-built app gets its own value. (b) No `field_serializer`: the schema types `started_at` as Pydantic's `AwareDatetime`, whose default JSON serialisation of a UTC value is ISO 8601 with the `Z` designator, so the wire value and the OpenAPI `format: date-time` stay in agreement and no document is described untruthfully. The FEAT-1 serialization point is not acted on here: FEAT-1's code is absent from main (per the feature map), and concurrency with other `main.py` items is recorded in `shared_risks.md`. The multi-worker residual still applies to any per-process capture and is restated under Plan Overview as an accepted limit, not fixed (no worker setting exists today, so fixing it would be gold plating).
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts ffbfc12 (with 8794a99 and a9695cc) ... Do not run /deliver against this item until that revert has merged." → Addressed by: checked rather than assumed. The precondition is met on this branch: no uptime router, schema, service or test exists, and the later comment records the revert merging as `0ac6818` (#29). Nothing in the plan depends on it beyond planning every file as new.
- Assumption (no comment, recorded per the ambiguity rule): criterion 3's "explicit offset" is satisfied by the ISO 8601 / RFC 3339 UTC designator `Z` (for example `2026-12-04T22:23:07.123456Z`), which Pydantic 2.13 emits for an aware UTC datetime. The tests assert the value parses to an aware datetime with `utcoffset() == 0` and ends in `Z`, never a naive timestamp. If a reviewer requires the literal `+00:00`, that is a plan change, because it forces a serializer that loses the OpenAPI `format: date-time` (the first comment above).

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, following the existing version-endpoint pattern (schema, service, router, registration in `create_app`). No database, no frontend, no external integration.

- The process start is captured once, in the existing `lifespan` in `backend/app/main.py`, through `uptime_service.capture_process_start()`, which records a timezone-aware UTC wall-clock `started_at` and a `time.monotonic()` reference together, and is stored on `app.state.process_start`. Capture happens before the existing database branch, so it also runs when `DATABASE_URL` is unset.
- Each request computes `uptime_seconds` as `time.monotonic()` now minus the monotonic reference. The monotonic clock never goes backwards, so the value is non-negative and grows between calls even if the wall clock is adjusted; `started_at` is read back unchanged from `app.state`, never recomputed.
- Accepted limit (from the tracker comment, not fixed here): the capture is per process. The Dockerfile starts one uvicorn process with no `--workers`; if workers are ever added, each would report its own start.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`: report process start time and seconds elapsed since it. Router `backend/app/routers/uptime.py`, `APIRouter(prefix="/api", tags=["uptime"])`, `response_model=UptimeResponse`; the handler takes `request: Request` and reads `request.app.state.process_start`.
- Service layer: `backend/app/services/uptime_service.py`: a frozen dataclass `ProcessStart(started_at: datetime, started_monotonic: float)`; `capture_process_start(now=..., monotonic=...) -> ProcessStart` (defaults `datetime.now(timezone.utc)` and `time.monotonic`, injectable for unit tests); `get_uptime_seconds(start: ProcessStart, monotonic=time.monotonic) -> float`.
- Repository layer: none. The endpoint reads no data store.
- Migrations: none.
- Registration: `backend/app/main.py`: import the uptime router and the service, `app.include_router(uptime_router)` beside the existing three, and set `app.state.process_start = uptime_service.capture_process_start()` as the lifespan's first statement. Update the module docstring's list of registered routers.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters
- Response: 200, `application/json`, schema `UptimeResponse` in `backend/app/schemas/uptime.py`:
  `uptime_seconds: float` (Pydantic `NonNegativeFloat`), `started_at: AwareDatetime` (UTC).
  Example: `{"uptime_seconds": 42.517, "started_at": "2026-12-04T22:23:07.123456Z"}`
- Other methods on the path: 405 Method Not Allowed (FastAPI default, no code).

## Technology Selection
- Start-time capture and elapsed time: chose the standard library's `datetime.now(timezone.utc)` and `time.monotonic()` over any new dependency, because stdlib covers both and `monotonic` guarantees criterion 2's non-negative, increasing value where a wall-clock difference does not.
- Capture point: chose FastAPI's own `lifespan` startup hook (already present in `main.py`) and `app.state` over a module-level global, because the lifespan is the framework's native "application startup" and runs once per served app under `uvicorn --factory`.
- UTC serialisation with an offset: chose Pydantic's built-in `AwareDatetime` default serialisation (installed, 2.13.4) over a custom `field_serializer`, because the default already emits ISO 8601 with `Z` and keeps the OpenAPI `format: date-time`; a hand-written serializer was measured on the earlier build to lose it.
- Non-negative number type: chose Pydantic's built-in `NonNegativeFloat` over a hand-written validator.
- `uptime_service.py`, `uptime.py` router and schema: no stdlib call, native platform feature or installed dependency provides an uptime endpoint, so these are built here (a few lines each).

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic model (`uptime_seconds: NonNegativeFloat`, `started_at: AwareDatetime`)
- [B] backend/app/services/uptime_service.py: `ProcessStart` dataclass, `capture_process_start()`, `get_uptime_seconds()`
- [B] backend/app/routers/uptime.py: `GET /api/uptime` handler reading `request.app.state.process_start`
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service with injected clocks
- [B] backend/tests/integration/test_uptime_integration.py: router tests over the real HTTP cycle and the OpenAPI document
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-07/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios (UAT Generation is ENABLED)

### Modified files
- [B] backend/app/main.py: register the uptime router in `create_app`, capture the process start in `lifespan`, update the docstring
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route`

No dependency changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` change: the feature adds an endpoint but changes no project structure, run configuration, dependency or test infrastructure, and neither file lists endpoints today. No E2E spec: no criterion involves the UI (Criterion coverage below).

## Testing Strategy
- Unit tests: `uptime_service` in isolation, clocks injected (no sleeping): capture returns an aware UTC `started_at` and keeps the monotonic reference; elapsed seconds equal now minus reference; zero at the start instant (edge); the start value is returned unchanged by repeated reads. No error case exists in this service (it performs no I/O and accepts no input), stated per `testing_standards.md` Section 1.1's minimum. Plus one app-factory test that the route is registered.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`; the route test joins the existing `test_main_unit.py`)
- Integration tests: `GET /api/uptime` through the session `client` fixture from `backend/tests/conftest.py` (lifespan runs, so `app.state.process_start` is set): 200 and exact key set, non-negative number, increase across two calls about a second apart (one real `time.sleep(1.1)`, which is what criterion 2 states), identical `started_at` across requests, UTC with `Z`, OpenAPI response schema is `UptimeResponse`, and `POST /api/uptime` returns 405 as the router error case. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. E2E Tests are ENABLED, but no criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, asked per criterion); this is an API-only endpoint with no frontend consumer.
  - Directory: e2e/tests/
  - File: not created (would be `TEST-07_uptime_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (POST is rejected), in Gherkin against the HTTP endpoint.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_create_app_registers_uptime_route` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_get_uptime_seconds_returns_elapsed_since_start`, `test_get_uptime_seconds_is_zero_at_start_instant` | verifying it needs no navigation or interaction: it is a timing property of the router and service |
| 3 | `started_at` captured once at startup, not recomputed, UTC with explicit offset | Integration | `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_capture_process_start_returns_utc_aware_started_at` | verifying it needs no navigation or interaction: it is startup state and serialisation |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_uptime_openapi_response_schema_is_uptime_response` | verifying it needs no navigation or interaction: it is the generated OpenAPI document |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has exactly uptime_seconds and started_at |
| 2 | non-negative, increases a second apart | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice two seconds apart, Then both uptime_seconds are at least 0 and the second is larger |
| 3 | `started_at` fixed at startup, UTC with offset | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then started_at is identical and ends in Z; When the backend restarts, Then started_at moves later and uptime_seconds drops |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When I open /openapi.json, Then GET /api/uptime's 200 response references the UptimeResponse schema |

## Manual verification plan
This endpoint has no UI. Every criterion is verified through HTTP from a terminal against the running stack, or by reading the API docs page in a browser. The backend is on `http://localhost:8010` (docker-compose.yml maps 8010:8010).

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running (`docker compose up -d --build` from the repo root) and the backend container reports healthy or running.
1. In a terminal, run `curl -s -i http://localhost:8010/api/uptime` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body → it is one JSON object with exactly two keys, `uptime_seconds` (a number such as `12.84`, not a quoted string) and `started_at` (a string such as `"2026-12-04T22:23:07.123456Z"`).

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` (for example `30.10`) → it is 0 or greater.
2. Wait about two seconds, run the same command again → `uptime_seconds` is larger than the first value by roughly the time waited (for example `32.15`).
3. Run the backend tests for this item: `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the summary line reports no failed or errored test and the command exits 0.

### Criterion 3: `started_at` captured once at startup, not recomputed, UTC with explicit offset
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart → `started_at` is character-for-character identical in both responses while `uptime_seconds` grew.
2. Read `started_at` → it ends in `Z` (the ISO 8601 UTC designator), never a bare time with no offset.
3. Run `docker compose restart backend`, wait until it answers, then run the curl again → `started_at` is now later than before and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. In a browser, open `http://localhost:8010/docs` and expand `GET /api/uptime` → the 200 response shows the `UptimeResponse` schema with `uptime_seconds` (number) and `started_at` (string, date-time).
2. Open `backend/app/schemas/uptime.py` in the repository → it defines `class UptimeResponse(BaseModel)` with those two fields.
