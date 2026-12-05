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
No feedback to act on. The item carries 41 tracker comments; the dispatching session read them newest first and found none that asks anything of the plan (39 framework "PR opened" link comments from earlier runs, one 2026-09-07 operator note about a state reset for an earlier measured run, one earlier `/deliver` PR-link comment carrying a build report). No plan PR exists, so there is no PR review feedback, and this is a fresh plan branched from current `main` (`d37a9cce`), so there is no merged-since overlap.

Assumptions recorded (ambiguities resolved without blocking, `user_story_alignment.md` Section 4):
1. "Captured once at application startup" is implemented as a capture inside `create_app()`, stored on `app.state`. `app = create_app()` runs once when uvicorn imports `app.main`, which is process startup, and every app instance (including each test's fresh `create_app()`) carries its own start. Chosen over the `lifespan` hook because a `TestClient` used without a `with` block never runs `lifespan`, which would turn the endpoint into a 500; chosen over a module-level global because a global would be shared by every app built in one test process and would not be "this app's" start.
2. "Explicit offset" is read literally: `started_at` serialises as `+00:00` (for example `2026-12-05T22:18:15.123456+00:00`), not Pydantic's default `Z` suffix. Both are valid ISO 8601 UTC; `+00:00` is the one no reader can call implicit.
3. `uptime_seconds` is measured on the monotonic clock (`time.monotonic()` difference since the captured start), not as `now - started_at` on the wall clock, so an NTP step or a manual clock change cannot make it decrease or go negative. It is a float with full precision, no rounding (the criterion asks for a number and nothing more).
4. No database is involved: the endpoint answers whether or not `DATABASE_URL` is set, because nothing in it touches the database. No test is added for that case, since no criterion asks for it.

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, following the shape TEST-05 established for `GET /api/version`: a schema in `backend/app/schemas/`, a small service in `backend/app/services/`, a router in `backend/app/routers/`, and one registration line in `backend/app/main.py`. The service captures the process start (UTC wall-clock datetime plus a monotonic reading) once, `create_app()` stores it on `app.state`, and the router reads it per request and asks the service for the elapsed monotonic seconds. No frontend, no database, no new dependency. Tests: unit tests for the service and the schema's serialisation, unit tests for the app factory's registration and start capture, and router integration tests for the HTTP cycle. No E2E spec: no criterion involves navigation or interaction through the UI.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns `UptimeResponse` (200). Router `APIRouter(prefix="/api", tags=["uptime"])`, handler `get_uptime(request: Request) -> UptimeResponse`, declared with `response_model=UptimeResponse`. It reads `request.app.state.process_start` (a `ProcessStart`) and returns `UptimeResponse(uptime_seconds=uptime_service.get_uptime_seconds(process_start), started_at=process_start.started_at)`.
- Service layer: `backend/app/services/uptime_service.py`.
  - `ProcessStart`: a frozen stdlib `@dataclass` with `started_at: datetime` (timezone-aware, UTC) and `monotonic_start: float`.
  - `capture_process_start() -> ProcessStart`: returns `ProcessStart(started_at=datetime.now(timezone.utc), monotonic_start=monotonic())`.
  - `get_uptime_seconds(process_start: ProcessStart) -> float`: returns `max(0.0, monotonic() - process_start.monotonic_start)`. The clamp keeps the non-negative guarantee explicit even though a monotonic clock does not go backwards.
  - Import the clock as `from time import monotonic` (module-level name), so tests patch `uptime_service.monotonic` exactly as the TEST-05 tests patch `version_service.version`, and never patch the global `time.monotonic` that the HTTP stack also uses.
- App factory: `backend/app/main.py` `create_app()` sets `app.state.process_start = capture_process_start()` once, right after constructing `FastAPI(...)`, and adds `app.include_router(uptime_router)` after the existing three. Update the module docstring's list of registered routers to name TEST-07's uptime router. No change to `lifespan`, CORS or the other routers.
- Schema: `backend/app/schemas/uptime.py`, `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: datetime`, plus a `@field_serializer("started_at")` that converts the value to UTC (`value.astimezone(timezone.utc)`) and returns `.isoformat()`, so the JSON string always ends in `+00:00`.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters.
- Response: 200, `application/json`, body defined by `app.schemas.uptime.UptimeResponse`:

```json
{"uptime_seconds": 1234.567891, "started_at": "2026-12-05T22:18:15.123456+00:00"}
```

- `uptime_seconds`: float, `>= 0`, seconds since this app instance was created, measured on the monotonic clock.
- `started_at`: ISO 8601 string in UTC with an explicit `+00:00` offset; identical on every request to the same running process.
- Other methods on the path (for example `POST /api/uptime`) answer 405, FastAPI's default; nothing is added for it.

## Technology Selection
- Process-start capture and elapsed time (`uptime_service.py`): chose the stdlib `time.monotonic()` and `datetime.now(timezone.utc)` over `psutil.Process().create_time()` (not installed, would be a new dependency) and over a wall-clock difference, because two stdlib calls cover the need and the monotonic clock cannot step backwards.
- `ProcessStart` value holder: chose a stdlib frozen `dataclasses.dataclass` over a Pydantic model, because it is an internal value never serialised at an API boundary.
- Per-app storage of the start: chose FastAPI's own `app.state` (installed, fastapi 0.139.2) over a module-level global, so each `create_app()` instance carries its own start.
- `started_at` serialisation with `+00:00`: chose the installed Pydantic 2.13.4 `field_serializer` over a hand-formatted `str` field or a custom JSON encoder, because it keeps the field typed as `datetime` and changes only its output form.
- `UptimeResponse` schema and the uptime router: no stdlib call, native platform feature or installed dependency replaces them; they are the project's own FastAPI and Pydantic conventions, as in TEST-05.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema, with the UTC `+00:00` serializer for `started_at` and `ge=0` on `uptime_seconds`.
- [B] backend/app/services/uptime_service.py: `ProcessStart`, `capture_process_start()`, `get_uptime_seconds()`.
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router.
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service, monotonic clock patched.
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for `UptimeResponse` serialisation and validation.
- [B] backend/tests/integration/test_uptime_integration.py: router integration tests, full HTTP cycle through `TestClient`.
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script, expanded from `## Manual verification plan`.
- [G] .claude/artifacts/TEST-07/uat_script.md: the artifact copy of the manual UAT script build-feature writes.

### Modified files
- [B] backend/app/main.py: import and register the uptime router, capture the process start onto `app.state` in `create_app()`, update the module docstring.
- [B] backend/tests/unit/test_main_unit.py: add tests that the factory registers `/api/uptime` and sets `app.state.process_start`.

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: neither lists the API's endpoints, and this feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the service (`capture_process_start`, `get_uptime_seconds`) with `uptime_service.monotonic` patched; the schema's serialisation and validation; the app factory's registration and start capture.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`, `test_uptime_schema_unit.py`; factory tests added to the existing `test_main_unit.py`)
  - Service cases: happy path (elapsed seconds), edge case (increase across a one-second clock advance), error/edge case (a clock reading before the start clamps to 0.0); `capture_process_start` returns a timezone-aware UTC datetime.
  - Schema cases: happy path (`+00:00` output), edge case (a non-UTC aware datetime is converted to UTC on output), error case (negative `uptime_seconds` raises `ValidationError`).
- Integration tests: `GET /api/uptime` through `TestClient` against a real app; happy path 200 with both fields, `started_at` stable across requests, UTC offset in the JSON, uptime increasing across a one-second advance (fresh app built after patching `uptime_service.monotonic` with a fake clock, so there is no real sleep), the OpenAPI document naming `UptimeResponse` as the 200 schema, and `POST /api/uptime` answering 405 as the endpoint's one reachable error case. No database fixture is used.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. E2E is ENABLED, but no acceptance criterion requires navigation or interaction through the UI, and the feature has no frontend (`testing_standards.md` Section 6, asked per criterion below).
  - Directory: e2e/tests/
  - File: none created (would be `TEST-07_uptime_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus an edge-case scenario (a restart produces a new, later `started_at` and a small `uptime_seconds`), as HTTP-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_create_app_registers_uptime_route` | verifying it needs no navigation or interaction: it is a router response; there is no UI for it |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_seconds_increases_between_two_calls_a_second_apart`, `test_get_uptime_seconds_returns_elapsed_monotonic_seconds`, `test_get_uptime_seconds_clamps_to_zero_when_clock_reads_before_start`, `test_uptime_response_rejects_negative_uptime_seconds` | verifying it needs no navigation or interaction: it is router and service behaviour against a controlled clock |
| 3 | `started_at` captured once at startup, not per request, serialised in UTC with an explicit offset | Integration | `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_create_app_captures_process_start_on_app_state`, `test_capture_process_start_returns_utc_aware_datetime`, `test_uptime_response_serialises_started_at_with_explicit_utc_offset`, `test_uptime_response_converts_non_utc_started_at_to_utc` | verifying it needs no navigation or interaction: it is app-factory wiring and a serialisation rule |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_uptime_openapi_declares_uptime_response_schema` | verifying it needs no navigation or interaction: it is the route's declared response model, read from the OpenAPI document |

Additional test, not mapped to a criterion but required by `testing_standards.md` Section 4 (every router endpoint: one error case): `test_post_uptime_returns_405_method_not_allowed`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/uptime`, Then the status is 200 and the body has a numeric `uptime_seconds` and a string `started_at` |
| 2 | non-negative and increasing | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/uptime` twice one second apart, Then both `uptime_seconds` values are at least 0 and the second is larger by roughly one second |
| 3 | `started_at` once at startup, UTC with explicit offset | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/uptime` twice, Then `started_at` is identical in both and ends in `+00:00`; edge: When the backend is restarted, Then `started_at` is later and `uptime_seconds` is small |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When a client reads `/openapi.json`, Then the 200 response of GET `/api/uptime` references the `UptimeResponse` schema |

## Manual verification plan
This feature has no UI: every criterion is verified against the running backend's HTTP API with `curl` in a terminal, and against the unit and integration tests.

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running from the repo root with `docker compose up -d --build`, and the backend is published at `http://localhost:8010` (the `8010:8010` mapping in `docker-compose.yml`).
1. In a terminal, run `curl -i http://localhost:8010/api/uptime` → the status line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body of the same response → it is one JSON object with exactly two keys, `uptime_seconds` (a number such as `42.137`, no quotes) and `started_at` (a quoted string such as `"2026-12-05T22:18:15.123456+00:00"`).

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as for criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` → two JSON bodies print.
2. Compare the two `uptime_seconds` values → both are 0 or greater, and the second is larger than the first by roughly 1 (for example `57.31` then `58.32`).
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset
Prerequisites: as for criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime`, wait about five seconds, then run it again → `started_at` is byte-for-byte identical in both responses while `uptime_seconds` has grown by about five.
2. Read `started_at` → it ends in `+00:00`, and `started_at` plus `uptime_seconds` equals the current UTC time (check with `date -u`) to within a couple of seconds.
3. Run `docker compose restart backend`, wait until `curl -s http://localhost:8010/api/uptime` answers again → `started_at` is now later than the value from step 1, and `uptime_seconds` is small (a few seconds).
4. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for criterion 1.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` → the 200 response's schema is shown as `UptimeResponse` with `uptime_seconds` (number) and `started_at` (string).
