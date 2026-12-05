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
- [ ] 1. `GET /api/uptime` returns **200** with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
- [ ] 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
- [ ] 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.

## Re-Plan Feedback
- Comment (tracker): 39 top-level comments, 0 threaded replies, none actionable → Addressed by: not acted on because 37 are framework "PR opened" link comments from earlier plan and deliver runs on this sandbox item, one is an operator reset note (2026-09-07) and one is an earlier run's delivery report; none asks for anything that contradicts or amends the description. No PR review feedback exists (first plan).
- Merged since the last plan: n/a (fresh plan, branched from current main at 47a43027).
- Assumption (criterion 3, "explicit offset"): `started_at` is serialised as `+00:00` (for example `2026-12-05T06:16:09.123456+00:00`), not as Pydantic's default `Z` suffix. Both are ISO 8601 UTC, but `+00:00` satisfies the literal reading of "explicit offset" without argument, so the schema carries a field serializer that emits `datetime.isoformat()` of the UTC value.
- Assumption (criterion 2, "increases"): `uptime_seconds` is computed from the monotonic clock (`time.monotonic()`), not from wall-clock subtraction, so an NTP step or a manual clock change can never make it negative or make it go backwards. `started_at` alone uses the wall clock, because it must be a calendar timestamp.
- Assumption (criterion 3, "at application startup"): the capture happens in the existing FastAPI `lifespan` startup hook in `backend/app/main.py`, stored on `app.state`, so it runs once per application start and never per request. Uptime is therefore application uptime, which equals process uptime under the shipped uvicorn single-app command.

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, following the existing version and health slices (router, service, schema; no repository, no database). At startup the `lifespan` hook records a `ProcessClock` (UTC wall-clock `started_at` plus a monotonic reference) on `app.state`. The router reads that clock per request, asks the service for the elapsed monotonic seconds, and returns an `UptimeResponse` Pydantic schema. The router is registered in `create_app()`. No frontend, no external API, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, report process uptime in seconds and the UTC startup timestamp. Router `backend/app/routers/uptime.py`, `APIRouter(prefix="/api", tags=["uptime"])`, `@router.get("/uptime", response_model=UptimeResponse)`, handler `get_uptime(request: Request) -> UptimeResponse` reading `request.app.state.process_clock`. No business logic in the router (`coding_standards.md` Section 2.2, Router to Service).
- Service layer: `backend/app/services/uptime_service.py`.
  - `ProcessClock`: frozen dataclass with `started_at: datetime` (timezone-aware, UTC) and `started_monotonic: float`, the same shape as `health_service.HealthReport`.
  - `start_process_clock() -> ProcessClock`: captures `datetime.now(timezone.utc)` and `time.monotonic()` once.
  - `compute_uptime_seconds(clock: ProcessClock, now_monotonic: float | None = None) -> float`: returns `now_monotonic - clock.started_monotonic`, reading `time.monotonic()` when `now_monotonic` is None (the parameter exists so unit tests need no patching of the clock).
- Startup wiring: in `backend/app/main.py`, the existing `lifespan` sets `app.state.process_clock = start_process_clock()` as its first statement, before the notes schema step, so the timestamp is as close to process start as the app can observe and a slow schema step does not delay it. `create_app()` adds `app.include_router(uptime_router)` after the existing three. Update the module docstring's list of registered routers to name TEST-07.
- Schema: `backend/app/schemas/uptime.py`, `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: datetime`, plus `@field_serializer("started_at")` returning `value.astimezone(timezone.utc).isoformat()` (criterion 3's explicit `+00:00` offset, see Re-Plan Feedback).
- Repository layer: none, the endpoint reads no data store.
- Migrations: none.
- Error handling: the endpoint takes no input, so its only reachable error is 405 on a non-GET method (FastAPI's own). No custom exception is introduced. Logging: none needed on the happy path; nothing here can fail at request time once startup ran.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query or path parameters.
- Response: 200, `application/json`, schema `UptimeResponse`:

```json
{"uptime_seconds": 42.517, "started_at": "2026-12-05T06:16:09.123456+00:00"}
```

- `uptime_seconds`: float, always >= 0, monotonically non-decreasing for the life of the process.
- `started_at`: ISO 8601 string in UTC with an explicit `+00:00` offset; identical on every response until the application restarts.
- Errors: 405 for any method other than GET (and HEAD/OPTIONS as FastAPI handles them).

## Technology Selection
- Startup timestamp (`started_at`): chose the standard library `datetime.now(timezone.utc)` over any date library, because the stdlib produces an aware UTC datetime directly and no installed or new dependency adds anything.
- Elapsed time (`uptime_seconds`): chose the standard library `time.monotonic()` over wall-clock subtraction (`datetime.now() - started_at`) and over `psutil` process create-time, because the monotonic clock is the only stdlib source guaranteed never to go backwards (criterion 2) and `psutil` would be a new dependency for what two lines do.
- Capture-once mechanism: chose the existing FastAPI `lifespan` hook plus `app.state` (installed dependency, already used in `main.py`) over a module-level global set at import time, because `lifespan` is the framework's own definition of application startup and keeps each `create_app()` instance independent (`test_create_app_returns_independent_instances`).
- UTC offset serialisation: chose a Pydantic `field_serializer` (Pydantic 2.13.4, installed with FastAPI) over a hand-built string field, because it keeps `started_at` typed as a datetime in the schema and changes only the wire format from `Z` to `+00:00`.
- `ProcessClock` value object: chose a stdlib frozen `dataclass` over a Pydantic model, matching `health_service.HealthReport`; it is internal and needs no validation.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema with `uptime_seconds` (float, ge=0) and `started_at` (datetime, serialised as UTC with `+00:00`).
- [B] backend/app/services/uptime_service.py: `ProcessClock` dataclass, `start_process_clock()`, `compute_uptime_seconds()`.
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router reading `request.app.state.process_clock`.
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for `start_process_clock` and `compute_uptime_seconds`.
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for `UptimeResponse` serialisation and validation.
- [B] backend/tests/integration/test_uptime_integration.py: full HTTP request/response tests for `GET /api/uptime`.
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus one edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from this plan's Manual verification plan.
- [G] .claude/artifacts/TEST-07/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3).

### Modified files
- [B] backend/app/main.py: `lifespan` records `app.state.process_clock = start_process_clock()` first; `create_app()` registers `uptime_router`; module docstring names TEST-07.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route`.

No dependency change, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: neither lists the API's endpoints, and this feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec, because no criterion involves UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: service layer (`start_process_clock` returns an aware UTC datetime and a monotonic reference; `compute_uptime_seconds` returns the elapsed monotonic difference, zero at the start instant, and grows with time) and the schema (`started_at` serialises with `+00:00`, a non-UTC aware datetime is converted to UTC, a negative `uptime_seconds` is rejected), plus the route registration in `create_app()`. Happy path, edge case and error case per tested function (`testing_standards.md` Section 1.1).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: the router through the full HTTP cycle with the session `client` fixture from `backend/tests/conftest.py` (whose `with TestClient(app)` runs `lifespan`, so startup capture is exercised for real): 200 with both fields; two calls one second apart (`time.sleep(1)` between them, the criterion's own interval) show a larger `uptime_seconds` and the same `started_at`; a fresh app built and started inside the test has a `started_at` between timestamps taken just before and just after startup; POST returns 405. Needs no database: the endpoint reads none, and `lifespan` already skips the schema step when `DATABASE_URL` is unset.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. The feature has no UI; every criterion is an HTTP response property, which `testing_standards.md` Section 5 classes as a router integration test, not an E2E test.
  - Directory: e2e/tests/
  - File: none for this feature (would be TEST-07_uptime_endpoint.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (restart resets `started_at` and `uptime_seconds`), describing the HTTP observations.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_and_started_at`, `test_post_uptime_returns_405_method_not_allowed`, `test_create_app_registers_uptime_route` | verifying it needs no navigation or interaction: it is a router response, there is no UI |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_compute_uptime_seconds_returns_elapsed_monotonic_time`, `test_compute_uptime_seconds_is_zero_at_start_instant` | verifying it needs no navigation or interaction: it is a router and service behaviour over time |
| 3 | `started_at` captured once at startup, not per request, serialised in UTC with an explicit offset | Integration | `test_get_uptime_started_at_is_captured_once_at_startup`, `test_start_process_clock_captures_aware_utc_datetime`, `test_uptime_response_serialises_started_at_with_utc_offset`, `test_uptime_response_converts_non_utc_started_at_to_utc` | verifying it needs no navigation or interaction: it is startup wiring plus a serialisation rule |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_uptime_response_rejects_negative_uptime_seconds`, `test_uptime_response_serialises_started_at_with_utc_offset` | verifying it needs no navigation or interaction: it is a schema definition and validation rule |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has exactly `uptime_seconds` (a number) and `started_at` (a string) |
| 2 | `uptime_seconds` non-negative and increasing | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice about a second apart, Then both values are >= 0 and the second is larger |
| 3 | `started_at` captured once, UTC with explicit offset | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then `started_at` is identical and ends in `+00:00`; edge: When the backend restarts, Then `started_at` is later and `uptime_seconds` is small again |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document, When I read the `/api/uptime` 200 response, Then it references the `UptimeResponse` schema |

## Manual verification plan
This feature has no UI: every criterion is verified against the HTTP response with `curl` (or by opening the URL in a browser tab) against the running stack, plus the backend test files.

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running from the repo root with `docker compose up -d --build`; the backend answers on `http://localhost:8010`.
1. In a terminal, run `curl -i http://localhost:8010/api/uptime` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body of that response → it is one JSON object with exactly two keys, `uptime_seconds` (a number such as `37.204`, no quotes) and `started_at` (a quoted string such as `2026-12-05T06:16:09.123456+00:00`).
3. Run `curl -i -X POST http://localhost:8010/api/uptime` → the status line reads `405 Method Not Allowed`.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` → note the `uptime_seconds` value, for example `51.880`; it is 0 or greater.
2. Wait about one second, then run `curl -s http://localhost:8010/api/uptime` again → `uptime_seconds` is larger than the value from step 1 by roughly the time you waited (for example `52.913`).
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.

### Criterion 3: `started_at` is captured once at application startup, in UTC with an explicit offset
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart → `started_at` is character-for-character identical in both responses, while `uptime_seconds` differs.
2. Read `started_at` → it ends in `+00:00` and its time matches the current UTC time minus `uptime_seconds` (within a second or two).
3. Run `docker compose restart backend`, wait until `curl -s http://localhost:8010/api/uptime` answers again → `started_at` is now later than the value from step 1 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with `uptime_seconds` and `started_at`, and `backend/app/routers/uptime.py` declares `response_model=UptimeResponse`.
2. Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` → the 200 response schema is shown as `UptimeResponse` with `uptime_seconds` (number) and `started_at` (string, date-time).
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py` → the run passes: no failed or errored test on its summary line and the command exits 0.
