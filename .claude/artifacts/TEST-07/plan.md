# Implementation Plan, TEST-07: Uptime endpoint

## Feature
> A small backend feature for the autonomous `/deliver` run (Arm E of measured run 2). Independent of TEST-08, which is frontend-only, so the two can be built in parallel.
>
> **What:** `GET /api/uptime` reports how long the process has been running, so an operator can tell a restart from a long-lived process without reading container logs.
>
> **Acceptance criteria**
> 1. `GET /api/uptime` returns **200** with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
> 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
> 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
> 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.
>
> **Notes:** Router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. Touches `main.py`'s router registration, so it must not run concurrently with another backend item that does the same.

## Acceptance Criteria
- [ ] 1. `GET /api/uptime` returns 200 with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
- [ ] 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
- [ ] 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.

## Re-Plan Feedback
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #26, squash ffbfc12 on main). ... Code revert pending: the operator reverts ffbfc12 (with 8794a99 and a9695cc) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged." → Addressed by: checked main as it stands at 47585df0 (this branch's base). No uptime code is present: there is no `backend/app/routers/uptime.py`, `backend/app/schemas/uptime.py` or `backend/app/services/uptime_service.py`, `backend/app/main.py` registers only the version, notes and health routers, and a search of `backend/app` and `backend/tests` for `uptime` and `started_at` finds nothing. So the earlier implementation is absent from main and this plan builds the endpoint in full rather than re-scoping around existing code. The "do not run /deliver until the revert has merged" instruction is an operator gate on the run, not on the plan: this is an assisted `/plan-feature` run, and the precondition it protects (no uptime code on main) already holds, so it changes nothing in this plan.
- Assumption (ambiguity, recorded per `user_story_alignment.md`): "serialised in UTC with an explicit offset" is read as the numeric offset `+00:00` (for example `2026-12-07T09:45:42.123456+00:00`), not the `Z` designator Pydantic emits by default. `+00:00` is unambiguously an explicit offset and `datetime.fromisoformat` parses it on every supported Python, so the schema serialises `started_at` through a field serializer rather than relying on Pydantic's default.
- Assumption (ambiguity): "captured once at application startup" is implemented as capture inside `create_app()`, stored on `app.state`, rather than inside the `lifespan` handler. The lifespan only runs when a client enters the app's context (the existing health integration test deliberately builds an unmanaged `TestClient`), and the existing lifespan already carries the database schema step; capture in the factory makes `started_at` exist for every app instance regardless of how it is served, and it is still exactly once per application instance. The deployed launch is `uvicorn app.main:create_app --factory` (backend/Dockerfile), so the factory call is the startup. The module-level `app = create_app()` in `main.py` also captures its own value on import; that instance is not the one the factory launch serves, so it is harmless and is left as is (no restructuring of `main.py`).

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, layered as the existing version and health endpoints are: a router in `backend/app/routers/uptime.py`, business logic in `backend/app/services/uptime_service.py`, and the response schema `UptimeResponse` in `backend/app/schemas/uptime.py`. `create_app()` captures the process start once (a wall-clock UTC timestamp for `started_at` and a monotonic reading for the elapsed time) and stores it on `app.state.process_start`; the router reads that value per request and computes `uptime_seconds` from the monotonic clock, so the reported uptime never goes backwards on a wall-clock adjustment. No database, no frontend, no external API, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns 200 with `UptimeResponse`. Router `APIRouter(prefix="/api", tags=["uptime"])`, one route `@router.get("/uptime", response_model=UptimeResponse)`, matching `backend/app/routers/version.py`'s shape. The handler takes `request: Request`, reads `request.app.state.process_start`, and returns `UptimeResponse(uptime_seconds=uptime_service.compute_uptime_seconds(process_start), started_at=process_start.started_at)`. No other method is registered, so `POST /api/uptime` answers FastAPI's 405.
- Service layer (`backend/app/services/uptime_service.py`):
  - `ProcessStart`: a frozen dataclass with `started_at: datetime` (timezone-aware, UTC) and `monotonic_start: float`.
  - `capture_process_start() -> ProcessStart`: returns `ProcessStart(started_at=datetime.now(UTC), monotonic_start=time.monotonic())`. Called once per app instance, from `create_app()`.
  - `compute_uptime_seconds(process_start: ProcessStart, now_monotonic: float | None = None) -> float`: returns `max(0.0, (time.monotonic() if now_monotonic is None else now_monotonic) - process_start.monotonic_start)`. The clamp is the guarantee behind criterion 2's "non-negative" for any input, and the injectable `now_monotonic` keeps the unit tests free of real sleeps.
- App factory (`backend/app/main.py`): import the uptime router and `capture_process_start`; in `create_app()`, after the `FastAPI(...)` construction, set `app.state.process_start = capture_process_start()` and add `app.include_router(uptime_router)` after the existing three `include_router` calls. Extend the module docstring's list of registered routers by one clause naming TEST-07. Nothing else in the factory or the lifespan changes.
- Schema (`backend/app/schemas/uptime.py`): `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: AwareDatetime`, plus a `@field_serializer("started_at")` that returns `value.astimezone(UTC).isoformat()`, so the JSON always carries `+00:00` even when handed an aware datetime in another zone. A naive datetime is rejected by `AwareDatetime`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters.
- Response: 200, `application/json`, schema `UptimeResponse`:
  ```json
  {"uptime_seconds": 12.483201, "started_at": "2026-12-07T09:45:42.123456+00:00"}
  ```
  `uptime_seconds`: number, `>= 0`, seconds since this application instance captured its start (monotonic clock). `started_at`: ISO 8601 string in UTC with the explicit offset `+00:00`, identical on every request to the same running process. Any method other than GET: 405 (FastAPI default).

## Technology Selection
- Start timestamp and elapsed time (`uptime_service.py`): chose the standard library's `datetime.now(UTC)` and `time.monotonic()` over a wall-clock difference (`datetime.now() - started_at`) or a third-party clock library, because the monotonic clock cannot move backwards on a system clock change, which is what keeps criterion 2 true, and no installed or new dependency adds anything here.
- Process start holder (`ProcessStart`): chose a standard-library frozen `dataclass` stored on FastAPI's built-in `app.state` over a module-level global or a new settings field, because `app.state` is per app instance (so `create_app()`'s fresh-instance property, asserted in `test_main_unit.py`, keeps holding) and needs no new mechanism.
- Response schema (`UptimeResponse`): chose Pydantic (already installed with FastAPI), its `AwareDatetime` type, `Field(ge=0)` and `field_serializer`, over hand-built validation or string formatting in the router; criterion 4 requires a Pydantic schema anyway.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema (`uptime_seconds` non-negative float, `started_at` aware datetime serialised in UTC with `+00:00`).
- [B] backend/app/services/uptime_service.py: `ProcessStart`, `capture_process_start()`, `compute_uptime_seconds()`.
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router reading `app.state.process_start`.
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service functions.
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for the schema's validation and UTC serialisation.
- [B] backend/tests/integration/test_uptime_integration.py: HTTP request/response tests for `GET /api/uptime`.
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus one edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from this plan's Manual verification plan.
- [G] .claude/artifacts/TEST-07/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: capture the process start once in `create_app()` onto `app.state.process_start`, register the uptime router, extend the docstring's router list.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route` and `test_create_app_captures_process_start_per_instance`.

No dependency is added or changed, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is touched. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion involves the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: service functions (`capture_process_start` returns a UTC-aware timestamp and a monotonic reading; `compute_uptime_seconds` returns elapsed seconds for an injected clock and clamps a negative difference to 0.0), schema behaviour (`UptimeResponse` serialises a non-UTC aware datetime as UTC with `+00:00`, rejects a negative `uptime_seconds` and a naive `started_at`), and the app factory (uptime route registered, a `ProcessStart` captured on each app instance's state). All clocks injected or monkeypatched; no sleeps.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: the real HTTP request/response cycle through `TestClient` against `create_app()`: 200 with exactly the two fields, an increasing `uptime_seconds` across two calls a second apart (a real `time.sleep(1.1)` between them, because the criterion is literally about two calls a second apart and the monotonic clock is not mocked at this tier), a `started_at` identical across requests and carrying a zero UTC offset, the OpenAPI document naming `UptimeResponse` for the route, and 405 on POST. No database is needed; the tests use the session `client` fixture or a fresh `create_app()` and do not request `database_url`.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. E2E Tests is ENABLED, but no criterion involves navigation or interaction through the UI and no frontend consumes this endpoint (`testing_standards.md` Section 6, fourth question, asked per criterion below).
  - Directory: e2e/tests/
  - File: none for this feature (would be TEST-07_uptime_endpoint.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (POST answers 405, or a restart changes `started_at`), verified against the HTTP API with `curl`, since there is no UI for this endpoint.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` (number) and `started_at` (ISO 8601 UTC) | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at` | verifying it needs no navigation or interaction: it is a router response, and no UI consumes the endpoint |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration, Unit | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_compute_uptime_seconds_returns_elapsed_monotonic_seconds`, `test_compute_uptime_seconds_clamps_negative_difference_to_zero`, `test_uptime_response_rejects_negative_uptime_seconds` | verifying it needs no navigation or interaction: it is router output over time plus a service computation and a schema rule |
| 3 | `started_at` captured once at startup, not recomputed per request, serialised in UTC with an explicit offset | Integration, Unit | `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_has_explicit_utc_offset`, `test_capture_process_start_records_utc_aware_timestamp`, `test_create_app_captures_process_start_per_instance`, `test_uptime_response_serialises_started_at_in_utc_with_offset`, `test_uptime_response_rejects_naive_started_at` | verifying it needs no navigation or interaction: it is app-factory state and a serialisation rule |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration, Unit | `test_get_uptime_openapi_declares_uptime_response_schema`, `test_uptime_response_serialises_started_at_in_utc_with_offset` | verifying it needs no navigation or interaction: it is a code-structure property, checked through the OpenAPI document and the schema class itself |

Additional tests (not mapped to a criterion, required by the router and service conventions): `test_post_uptime_returns_405_method_not_allowed` (integration, the endpoint's only reachable error case), `test_create_app_registers_uptime_route` (unit).

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with the two fields | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has a numeric `uptime_seconds` and an ISO 8601 `started_at` |
| 2 | `uptime_seconds` non-negative and increasing | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice a second apart, Then both values are at least 0 and the second is greater than the first |
| 3 | `started_at` captured once, UTC with explicit offset | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then `started_at` is identical and ends in `+00:00`; and When the backend restarts, Then `started_at` changes |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I read /openapi.json, Then the GET /api/uptime 200 response references the `UptimeResponse` schema |

## Manual verification plan
None of the four criteria is verifiable through the UI: no frontend screen shows the uptime, so each block below reads the HTTP response with `curl` (or the source tree) instead of clicking through a page.

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: on branch `feature/TEST-07-uptime-endpoint`, Docker running, nothing else bound to host port 8010; from the repository root run `docker compose up -d --build` and wait until `docker compose ps` shows the `backend` service running.
1. In a terminal run `curl -i http://localhost:8010/api/uptime` → the first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the response body → it is a JSON object with exactly two keys: `uptime_seconds`, a number such as `37.512903`, and `started_at`, a string such as `2026-12-07T09:45:42.123456+00:00`.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: the stack from Criterion 1 is still up.
1. Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` → two JSON bodies print one after the other.
2. Compare the two `uptime_seconds` values → both are 0 or greater, and the second is larger than the first by roughly 1 (for example `41.20` then `42.21`).
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.

### Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset
Prerequisites: the stack from Criterion 1 is still up.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart → `started_at` is byte-for-byte identical in both bodies while `uptime_seconds` grew.
2. Look at the end of the `started_at` value → it ends in `+00:00` (an explicit UTC offset, not `Z` and not a bare local time), and its date and time are the moment the backend container started, in UTC.
3. Run `docker compose restart backend`, wait until `docker compose ps` shows it running again, then run `curl -s http://localhost:8010/api/uptime` → `started_at` now holds a later timestamp than in step 1, and `uptime_seconds` is small (a few seconds): this is the restart an operator can now tell apart from a long-lived process.
4. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_main_unit.py` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the stack from Criterion 1 is still up.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` → the 200 response's schema is shown as `UptimeResponse` with the two fields.
3. Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py` → the run passes: no failed or errored test on its summary line, exit code 0.
