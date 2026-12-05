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
- Comment (tracker): "mayker-dev: PR opened for TEST-07 — https://github.com/bemayker/framework-improvement/pull/39 ... started_at is captured at module import, which equals process start only because the Dockerfile launches a single uvicorn process ... The UAT script ... claimed the OpenAPI schema documents started_at as string with format: date-time ..." → Addressed by: read as history, not as a requirement. Verified on this branch (base 23f48033) that no uptime code exists: a grep for `uptime` over `backend/app`, `backend/tests`, `e2e` and `frontend/src` returns nothing, so the earlier build is not on main and this plan builds from scratch. Two lessons are carried over: (a) `started_at` is captured inside `create_app()` (the factory uvicorn calls once at startup via `--factory`, see `backend/Dockerfile`) rather than at module import, and uptime is measured on `time.monotonic()`; the per-process residual the comment names still holds for any multi-worker deployment and is recorded under Plan Overview as a known limitation, not fixed (no criterion asks for it). (b) The UAT script must not claim the OpenAPI document carries `format: date-time` for `started_at`; it describes the served JSON value only.
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts ffbfc12 (with 8794a99 and a9695cc) on the sandbox main ... Do not run /deliver against this item until that revert has merged." → Not acted on because the precondition is met on this branch: the uptime code is absent from main at 23f48033 (grep above), so there is nothing left to revert and nothing to block on.
- Comment (tracker): the remaining 38 comments are framework "mayker-dev: PR opened for TEST-07 — {url}" link notes from earlier, since-reset runs → Not acted on because they carry no request beyond the link.

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, following the slice shape TEST-05's version endpoint already uses (router, service, schema; no repository, no database).

- **Service** (`backend/app/services/uptime_service.py`): a frozen `ProcessClock` dataclass holding `started_at` (a UTC-aware `datetime` from `datetime.now(timezone.utc)`) and `started_monotonic` (from `time.monotonic()`), both captured in one `start_clock()` call; and `get_uptime_seconds(clock)` returning `time.monotonic() - clock.started_monotonic`. Measuring elapsed time on the monotonic clock rather than by subtracting wall-clock times means a system clock adjustment (NTP step, DST does not apply to UTC but NTP does) can never make `uptime_seconds` negative or go backwards, which is criterion 2's guarantee by construction.
- **Startup capture** (criterion 3): `create_app()` in `backend/app/main.py` calls `uptime_service.start_clock()` once and stores the result on `app.state.process_clock`. The router reads it from `request.app.state` on each request and never recomputes it. Capturing in the factory rather than in `lifespan` means the value exists even when an app is driven without its lifespan, and capturing it rather than at module import means each app instance owns its own start time (the module-level `app = create_app()` and uvicorn's `--factory` call each get their own; the served one is the factory's).
- **Schema** (criterion 4): `UptimeResponse` in `backend/app/schemas/uptime.py`, `uptime_seconds: float` constrained `ge=0`, `started_at: AwareDatetime` (rejects a naive datetime), with a `field_serializer` on `started_at` that emits `value.astimezone(timezone.utc).isoformat()`, so the wire value always ends in the explicit offset `+00:00` (pydantic's default JSON form for UTC is the `Z` designator; `+00:00` is chosen because the criterion says "explicit offset", and the serializer pins it rather than leaving it to a library default).
- **Router** (`backend/app/routers/uptime.py`): `APIRouter(prefix="/api", tags=["uptime"])`, `GET /uptime` with `response_model=UptimeResponse`; no business logic, it builds the response from the service's two values.
- **Registration**: one `app.include_router(uptime_router)` line plus its import in `create_app()`, after the existing three.

Known limitation, recorded not fixed: `started_at` is per process. The backend runs one uvicorn process (`backend/Dockerfile`, no `--workers`), so this is the process start. A future multi-worker deployment would give each worker its own `started_at`, and consecutive calls landing on different workers would not show a monotonic `uptime_seconds`. No criterion covers multiple workers.

Assumptions: (1) `uptime_seconds` is returned unrounded as a JSON number (the criterion says `<number>` and asks for no precision). (2) No frontend consumer: the feature text names only the endpoint and an operator reading it.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, report the process's start time and elapsed seconds. Read-only, no request body, no query parameters.
- Service layer: `backend/app/services/uptime_service.py` with `ProcessClock` (frozen dataclass: `started_at: datetime`, `started_monotonic: float`), `start_clock() -> ProcessClock`, `get_uptime_seconds(clock: ProcessClock) -> float`. Imports `time` and `datetime` as modules so unit tests monkeypatch `uptime_service.time.monotonic` and the clock source deterministically.
- Repository layer: none, the endpoint reads no data.
- Migrations: none.
- App wiring: `create_app()` sets `app.state.process_clock = uptime_service.start_clock()` before including routers, and includes `uptime_router`. The router takes `request: Request` and reads `request.app.state.process_clock`.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: none (no body, no query parameters)
- Response: 200, `application/json`, body defined by `UptimeResponse`:

```json
{"uptime_seconds": 42.517301, "started_at": "2026-12-05T14:45:25.123456+00:00"}
```

- `uptime_seconds`: JSON number, `>= 0`, grows between calls.
- `started_at`: ISO 8601 string in UTC ending in `+00:00`, identical on every call to the same running process.
- Other methods on `/api/uptime` (for example POST) answer 405 Method Not Allowed, FastAPI's default.

## Technology Selection
- Start-time capture: chose the standard library's `datetime.now(timezone.utc)` over any third-party time library (none installed would add anything; stdlib covers it).
- Elapsed-time measurement: chose the standard library's `time.monotonic()` over subtracting two wall-clock `datetime` values, because a wall-clock step could make the difference negative or shrink it, which would break criterion 2; and over `psutil` process start time, which is not installed and would be a new dependency for what one stdlib call does.
- Per-app storage of the captured clock: chose Starlette's existing `app.state` (installed with FastAPI) over a module-level global, because a global is captured at import and is shared by every `create_app()` instance.
- Response schema and UTC validation: chose pydantic's installed `BaseModel`, `Field(ge=0)` and `AwareDatetime` (pydantic 2.13.4 per `backend/uv.lock`) over hand-written validation, and a `field_serializer` over the default `Z` designator to pin the `+00:00` offset.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema (criterion 4), `ge=0` on `uptime_seconds`, `AwareDatetime` plus `+00:00` serializer on `started_at`
- [B] backend/app/services/uptime_service.py: `ProcessClock`, `start_clock()`, `get_uptime_seconds()`
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for the schema's validation and serialisation
- [B] backend/tests/integration/test_uptime_integration.py: full HTTP cycle tests for the endpoint
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-07/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import the uptime router and service, capture `app.state.process_clock` once in `create_app()`, include the router
- [B] backend/tests/unit/test_main_unit.py: assert the uptime route is registered and that each app captures its own process clock

No dependency is added, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: this feature changes no project structure, run configuration, dependency or test infrastructure, and neither file lists individual endpoints (README names only the backend base URL).

## Testing Strategy
- Unit tests: `uptime_service` (start capture is UTC-aware and paired with a monotonic reading; elapsed time from injected monotonic values, zero at start), `UptimeResponse` (serialises `started_at` with `+00:00`, converts a non-UTC aware value to UTC, rejects a naive datetime, rejects a negative `uptime_seconds`), and `create_app()` (route registered, clock captured per app).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/uptime` through the session `client` fixture in `backend/tests/conftest.py`: 200 and exact key set, increase across a real one-second gap, stable `started_at` across requests, UTC offset on the wire, OpenAPI response references `UptimeResponse`, 405 on POST. The endpoint touches no database, so no DB fixture is used.
  - Directory: backend/tests/integration/
- E2E tests: none. No acceptance criterion involves navigation or interaction through the UI; no frontend consumes `/api/uptime` (testing_standards.md Section 6, asked per criterion below).
  - Directory: e2e/tests/
  - File: none for this feature (would be `TEST-07_uptime_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (a non-GET method answers 405), verified with `curl` against the running stack.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at` | verifying it needs no navigation or interaction: it is a router response, and no UI consumes it |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration, Unit | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_get_uptime_seconds_returns_elapsed_monotonic_time`, `test_get_uptime_seconds_is_zero_at_start` | verifying it needs no navigation or interaction: it is service arithmetic plus a router response |
| 3 | `started_at` captured once at startup, not per request, UTC with explicit offset | Integration, Unit | `test_get_uptime_started_at_is_stable_across_requests`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_start_clock_captures_utc_aware_start_time`, `test_create_app_captures_process_clock_once_per_app`, `test_uptime_response_serialises_started_at_with_utc_offset` | verifying it needs no navigation or interaction: it is app-factory wiring and a serialisation rule |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration, Unit | `test_openapi_documents_uptime_response_schema`, `test_uptime_response_rejects_naive_started_at`, `test_uptime_response_rejects_negative_uptime_seconds` | verifying it needs no navigation or interaction: it is a schema definition and its validation rules |

Further tests the builder writes beyond the table (router error case and edge cases, per testing_standards.md Sections 1.1 and 1.2): `test_post_uptime_returns_405_method_not_allowed`, `test_uptime_response_converts_non_utc_started_at_to_utc`, `test_create_app_registers_uptime_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has exactly `uptime_seconds` and `started_at` |
| 2 | non-negative and increasing | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice a second apart, Then both `uptime_seconds` are >= 0 and the second is larger |
| 3 | captured once, UTC with explicit offset | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then `started_at` is identical and ends in `+00:00`; When the backend restarts, Then `started_at` is later and `uptime_seconds` restarts near 0 |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I read /openapi.json, Then `/api/uptime` 200 references the `UptimeResponse` schema |

## Manual verification plan
No criterion is verifiable through the UI: no frontend screen consumes `GET /api/uptime`. Every check below reads the HTTP response with `curl` from a terminal at the repository root.

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: Docker running; from the repository root run `docker compose up -d --build`, then `docker compose ps` until `backend` is running; host port 8010 free (published by `docker-compose.yml`).
1. Run `curl -i http://localhost:8010/api/uptime` → the first line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body → a JSON object with exactly two keys, for example `{"uptime_seconds":12.84,"started_at":"2026-12-05T14:45:25.123456+00:00"}`: `uptime_seconds` is a bare number (no quotes) and `started_at` is a quoted date-time string.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: stack from Criterion 1 still up.
1. Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` → two JSON bodies print.
2. Compare the two `uptime_seconds` values → both are 0 or greater, and the second is larger than the first by about 1 (for example 30.21 then 31.23).

### Criterion 3: `started_at` is captured once at startup, not per request, and is UTC with an explicit offset
Prerequisites: stack from Criterion 1 still up.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart → the two `started_at` strings are character-for-character identical while `uptime_seconds` differs.
2. Read `started_at` → it ends in `+00:00` (not `Z`, not a local offset such as `+01:00`, and not missing an offset).
3. Run `docker compose restart backend`, wait until `docker compose ps` shows it running, then run `curl -s http://localhost:8010/api/uptime` → `started_at` is now later than the value from step 1, and `uptime_seconds` is small (a few seconds), showing the restart.
Do not expect the OpenAPI document at `/openapi.json` to show `format: date-time` for `started_at`: the custom serializer means it is documented as a plain string. The criterion is about the served value, read in step 2.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: stack from Criterion 1 still up; repository checked out on `feature/TEST-07-uptime-endpoint`.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with fields `uptime_seconds` and `started_at`.
2. Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` entry → its `get` 200 response schema is `{"$ref": "#/components/schemas/UptimeResponse"}`, and `components.schemas.UptimeResponse` lists `uptime_seconds` and `started_at` as required properties.
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.

Edge case: run `curl -i -X POST http://localhost:8010/api/uptime` → `HTTP/1.1 405 Method Not Allowed`.
