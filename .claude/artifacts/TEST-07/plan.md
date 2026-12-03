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
- Comment (tracker), 2026-09-14, "PR opened for TEST-07 ... #39 ... started_at is captured at module import ... the OpenAPI schema documents started_at as a bare string": history from an earlier run whose code is not on this branch (the sandbox was reset; `backend/app/` on this branch has no uptime module). → Not acted on as a request. Two observations from it are carried as facts to verify at build time rather than as instructions: (a) a `field_serializer` returning `str` makes the generated OpenAPI document show `started_at` as a plain string; this plan accepts that, since no criterion concerns the OpenAPI document (see Assumptions); (b) per-process capture is the correct semantics for "how long the process has been running", so the multi-worker note is recorded as an assumption, not a defect.
- Comment (tracker), 2026-09-07, "Reset to to do ... Code revert pending ... Do not run /deliver against this item until that revert has merged": → Not acted on. This is a plan, not a `/deliver` run, and the precondition it names is already met on this branch: no uptime router, schema or service exists under `backend/app/` at `8dfa3c0d`.
- The remaining 34 tracker comments are framework "PR opened for TEST-07" link notices with no request in them. → Not acted on: they carry no feedback.

## Plan Overview
One read-only backend endpoint, `GET /api/uptime`, following the existing version and health slices (Router, Service, Schema; no repository and no database, since nothing is persisted).

- `backend/app/services/uptime_service.py` captures the process start once, at import, as a frozen pair: the wall-clock start in UTC (`datetime.now(timezone.utc)`) and the monotonic clock reading (`time.monotonic()`). The import happens exactly once per process, when `app.main` imports the router at application startup (the Dockerfile launches `uvicorn app.main:create_app --factory`). Uptime per request is `time.monotonic()` minus the captured monotonic reading, so it is non-negative and never jumps when the wall clock is adjusted.
- `backend/app/schemas/uptime.py` defines `UptimeResponse` with `uptime_seconds: float` and `started_at: AwareDatetime`, serialising `started_at` as `isoformat()` after `astimezone(timezone.utc)`, so the wire value always ends in `+00:00`.
- `backend/app/routers/uptime.py` exposes the route with `response_model=UptimeResponse`; it only maps the service result onto the schema.
- `backend/app/main.py` gains one import and one `app.include_router(uptime_router)` line, plus a docstring mention, nothing else.

No frontend, no database, no new dependency, no configuration value.

### Assumptions (scope decisions, recorded rather than blocking)
- A1. "Explicit offset" is read as the numeric offset `+00:00`, not the `Z` designator Pydantic emits by default for UTC. A field serializer produces it. Both are valid ISO 8601 UTC; the numeric form is the literal reading of "explicit offset".
- A2. "Captured once at application startup" is satisfied by capturing at import of `app.services.uptime_service`, which happens once per process during startup. Not in the `lifespan` hook: that would need `app.state` plumbing and a fallback for an app used without its lifespan, for no behaviour the criteria ask for. Consequence, stated rather than hidden: in a multi-worker deployment each worker reports its own process start, which is what "how long the process has been running" means.
- A3. `uptime_seconds` is a float with full precision (no rounding). The criteria say "a number" and ask for no unit precision; rounding would be gold plating.
- A4. The generated OpenAPI document may show `started_at` as a plain string, because the serializer returns `str`. No criterion concerns the OpenAPI document, so the build does not add workarounds for it, and the UAT script must not claim `format: date-time`.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns 200 with `UptimeResponse`. Router `backend/app/routers/uptime.py`, `APIRouter(prefix="/api", tags=["uptime"])`, mirroring `backend/app/routers/version.py`. No request input. Other methods answer 405 through FastAPI's own routing.
- Service layer: `backend/app/services/uptime_service.py`.
  - `ProcessStart`: frozen dataclass with `started_at: datetime` (aware, UTC) and `monotonic_at: float`.
  - `capture_process_start(wall_clock=..., monotonic=time.monotonic) -> ProcessStart`: reads both clocks once; the clock callables are parameters so unit tests inject fakes instead of sleeping. The default wall clock returns `datetime.now(timezone.utc)`.
  - `PROCESS_START: ProcessStart = capture_process_start()` at module level: the single capture.
  - `UptimeReport`: frozen dataclass with `uptime_seconds: float` and `started_at: datetime`.
  - `get_uptime(start: ProcessStart | None = None, monotonic=time.monotonic) -> UptimeReport`: uses `PROCESS_START` when `start` is None; returns `monotonic() - start.monotonic_at` and `start.started_at` unchanged. It never reads the wall clock, so `started_at` cannot be recomputed per request.
  - No logging needed: nothing on this path can fail.
- Schema: `backend/app/schemas/uptime.py`, `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: AwareDatetime`, plus `@field_serializer("started_at")` returning `value.astimezone(timezone.utc).isoformat()`. `AwareDatetime` rejects a naive datetime at construction, so a timezone-less value can never reach the wire.
- Repository layer: none; nothing is persisted.
- Migrations: none.
- App registration: `backend/app/main.py` imports `router as uptime_router` from `app.routers.uptime` and calls `app.include_router(uptime_router)` after the existing three; the module docstring's list of registering features gains TEST-07. No change to lifespan, CORS middleware or settings.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters.
- Response: 200, `application/json`:

```json
{"uptime_seconds": 12.483915, "started_at": "2026-12-03T15:34:37.204118+00:00"}
```

- `uptime_seconds`: JSON number, at least 0, grows with the process lifetime.
- `started_at`: ISO 8601 string, UTC, always ending in `+00:00`; identical on every response from the same process.
- Errors: none specific; `POST /api/uptime` answers 405 (FastAPI default).

## Technology Selection
- Process start and uptime measurement (`uptime_service.py`): chose the standard library `time.monotonic()` and `datetime.now(timezone.utc)` over `psutil.Process().create_time()` or reading `/proc/self/stat`, because the stdlib covers it with no dependency and a monotonic clock cannot go backwards when the wall clock is adjusted.
- Response schema (`schemas/uptime.py`): chose Pydantic's `BaseModel`, `AwareDatetime` and `field_serializer`, already installed with FastAPI, over a hand-written dict or a custom JSON encoder, because criterion 4 requires a Pydantic schema and `AwareDatetime` rejects a naive datetime for free.
- Router (`routers/uptime.py`): FastAPI's `APIRouter`, already installed; no alternative rung applies.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema with UTC `+00:00` serialisation of `started_at`.
- [B] backend/app/services/uptime_service.py: one-time process start capture and per-request uptime computation.
- [B] backend/app/routers/uptime.py: `GET /api/uptime` route returning `UptimeResponse`.
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for start capture and uptime computation with injected clocks.
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for the schema's serialisation and its rejection of naive datetimes.
- [B] backend/tests/integration/test_uptime_integration.py: router integration tests through the real HTTP cycle.
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case.
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan.
- [G] .claude/artifacts/TEST-07/uat_script.md: copy of the manual UAT script written by build-feature Section 14 step 3.

### Modified files
- [B] backend/app/main.py: import and register `uptime_router`; docstring names TEST-07.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route`.

No dependency manifest changes, so no lockfile is regenerated. No E2E spec: no criterion needs browser navigation or interaction (see Criterion coverage). Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: service and schema, isolated with injected fake clocks (no sleeping, no app).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`, `test_uptime_schema_unit.py`), plus one test added to the existing `test_main_unit.py`.
  - Service cases: `test_capture_process_start_records_utc_wall_clock_and_monotonic_reading` (happy path), `test_get_uptime_returns_elapsed_monotonic_seconds` (happy path), `test_get_uptime_returns_zero_at_the_capture_instant` (edge: non-negative boundary), `test_get_uptime_increases_between_calls_one_second_apart` (fake monotonic advancing by 1.0), `test_get_uptime_never_reads_the_wall_clock_again` (started_at returned is the captured object; a wall clock that raises if called proves no recomputation), `test_process_start_is_captured_once_at_import` (`get_uptime()` with no arguments returns `PROCESS_START.started_at` on two calls).
  - Schema cases: `test_uptime_response_serialises_started_at_with_explicit_utc_offset` (JSON value ends in `+00:00`, parses with `datetime.fromisoformat`), `test_uptime_response_converts_non_utc_aware_datetime_to_utc` (edge: a `+02:00` input serialises as the same instant in `+00:00`), `test_uptime_response_rejects_naive_started_at` (error: `ValidationError`), `test_uptime_response_rejects_negative_uptime_seconds` (error: `ValidationError`).
  - App factory: `test_create_app_registers_uptime_route`.
- Integration tests: the router through the real HTTP request and response cycle, using the session `client` fixture from `backend/tests/conftest.py` (no database needed; the version tests show the endpoint shape answers without `DATABASE_URL`).
  - Directory: backend/tests/integration/
  - File: `test_uptime_integration.py`
  - Cases: `test_get_uptime_returns_200_with_uptime_seconds_and_started_at` (status 200, exactly the two keys, number and string types), `test_get_uptime_seconds_is_non_negative_and_increases_a_second_later` (two calls with a real `time.sleep(1)` between them; second value greater than the first), `test_get_uptime_started_at_is_identical_across_requests` (two calls, same string), `test_get_uptime_started_at_is_iso_8601_utc_with_explicit_offset` (ends in `+00:00`, `datetime.fromisoformat` yields `utcoffset() == timedelta(0)`), `test_post_uptime_returns_405_method_not_allowed` (the endpoint's only reachable error case).
- E2E tests: none. E2E is ENABLED in CLAUDE.md, but no TEST-07 criterion involves UI navigation or interaction (the feature has no frontend), so every criterion is covered at unit or integration level per the table below.
  - Directory: e2e/tests/
  - File: none for TEST-07.
- UAT scenarios: one scenario per criterion plus one edge case (a second request does not move `started_at`; a backend restart does), driven against the running backend with HTTP requests.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_create_app_registers_uptime_route` | Verifying it needs no navigation or interaction: it is a router response shape, with no UI. |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Unit | `test_get_uptime_returns_zero_at_the_capture_instant`, `test_get_uptime_increases_between_calls_one_second_apart`, `test_get_uptime_seconds_is_non_negative_and_increases_a_second_later` | Verifying it needs no navigation or interaction: it is a service computation, confirmed end to end by one integration test. |
| 3 | `started_at` is captured once at startup, not recomputed per request, serialised in UTC with an explicit offset | Unit | `test_get_uptime_never_reads_the_wall_clock_again`, `test_process_start_is_captured_once_at_import`, `test_uptime_response_serialises_started_at_with_explicit_utc_offset`, `test_uptime_response_converts_non_utc_aware_datetime_to_utc`, `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_iso_8601_utc_with_explicit_offset` | Verifying it needs no navigation or interaction: it is a capture rule and a serialisation rule, confirmed on the wire by two integration tests. |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_uptime_response_rejects_naive_started_at`, `test_uptime_response_rejects_negative_uptime_seconds` | Verifying it needs no navigation or interaction: it is the schema's own validation, and the route's `response_model` is checked by the integration shape test. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/uptime`, Then the status is 200 and the body has exactly `uptime_seconds` (number) and `started_at` (string) |
| 2 | non-negative and increasing | covered at Unit, see Criterion coverage | Given the backend is running, When a client calls GET `/api/uptime` twice one second apart, Then both values are at least 0 and the second is greater |
| 3 | captured once, UTC with explicit offset | covered at Unit, see Criterion coverage | Given the backend is running, When a client calls GET `/api/uptime` twice, Then `started_at` is identical and ends in `+00:00`; and after a backend restart it is later |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend is running, When a reviewer opens `backend/app/schemas/uptime.py`, Then `UptimeResponse` defines both fields and the router uses it as `response_model` |

## Manual verification plan
This feature has no UI. Every check runs against the backend over HTTP, from a terminal on the host, with the stack started by `docker compose up -d` from the repository root (backend published at `http://localhost:8010`).

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running (`docker compose up -d`), and `curl -fsS http://localhost:8010/api/version` answers.
1. Run `curl -s -i http://localhost:8010/api/uptime` → the first line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body → it is one JSON object with exactly two keys, `uptime_seconds` (an unquoted number such as `42.17`) and `started_at` (a quoted string such as `"2026-12-03T15:34:37.204118+00:00"`), and nothing else.
3. Open `http://localhost:8010/docs` in a browser → the `uptime` tag lists `GET /api/uptime` with a 200 response.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` → a value of 0 or more.
2. Wait about one second, run the same command again → the new `uptime_seconds` is greater than the first, by roughly one second plus the wait between your commands.
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 3: `started_at` is captured once at startup, not recomputed per request, in UTC with an explicit offset
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart, and compare `started_at` → the two strings are character-for-character identical.
2. Read the end of `started_at` → it ends in `+00:00`, and the date and time match the moment the backend container last started, in UTC (compare with `docker compose ps`, which shows how long ago `backend` started).
3. Run `docker compose restart backend`, wait until `curl -fsS http://localhost:8010/api/version` answers again, then run `curl -s http://localhost:8010/api/uptime` → `started_at` is now later than the value from step 1, and `uptime_seconds` has dropped back to a few seconds.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the TEST-07 branch is checked out.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Open `backend/app/routers/uptime.py` → the `GET /uptime` route declares `response_model=UptimeResponse`.
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
