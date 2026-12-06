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
No tracker comment, PR review comment or merged-since verdict reached this plan: the dispatching session read all 42 tracker comments (40 framework "PR opened" links, 1 operator state-reset note of 2026-09-07, 1 delivery-run report of 2026-09-14 on an earlier build whose code is no longer on main) and found none that asks for anything beyond the description. Fresh plan, branched from `origin/main` at `23557086`, so no merged-since check applies.

Assumptions made instead of blocking (`user_story_alignment.md` Section 4):
1. "Captured once at application startup" is satisfied by capturing the start mark inside `create_app()` and storing it on `app.state`. `create_app()` runs once per process (`app = create_app()` at import of `app.main`), and capturing there rather than in the `lifespan` hook means the mark exists even when a test client is built without entering its context, so the endpoint can never answer 500 for a missing mark.
2. "UTC with an explicit offset" accepts the ISO 8601 UTC designator `Z` as well as `+00:00`. Pydantic 2.13 (the locked version) serialises a `timezone.utc` datetime with `Z`; tests assert the parsed value's UTC offset is zero and that the string carries a designator, never that it is one spelling.
3. `uptime_seconds` is measured on the monotonic clock (`time.monotonic()`), not by subtracting wall-clock times, so a wall-clock adjustment (NTP step) can never make it negative or jump. `started_at` is the wall-clock UTC instant taken at the same moment, for display.
4. `uptime_seconds` is a float with sub-second precision, not rounded: the criterion says "number", and rounding to whole seconds could report equal values for two calls exactly one second apart.

## Plan Overview
Backend only. One new read-only endpoint, `GET /api/uptime`, following the router, service and schema split the existing `/api/version` and `/api/health` endpoints use. A small service module captures a start mark (UTC wall time plus a monotonic reading) once, in `create_app()`, and computes elapsed seconds from it per request. A Pydantic schema in `backend/app/schemas/uptime.py` defines the response. No database, no repository, no migration, no frontend, no external API, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns the process start instant and seconds elapsed since it. Read-only, no input. Router in `backend/app/routers/uptime.py` with `APIRouter(prefix="/api", tags=["uptime"])`, `response_model=UptimeResponse`, matching `backend/app/routers/version.py`.
- Service layer: `backend/app/services/uptime_service.py`:
  - a frozen dataclass `StartupMark` with `started_at: datetime` (timezone-aware, UTC) and `monotonic_start: float`;
  - `capture_startup() -> StartupMark`, reading `datetime.now(timezone.utc)` and `time.monotonic()` once each;
  - `compute_uptime_seconds(mark: StartupMark, now_monotonic: float | None = None) -> float`, returning `now_monotonic - mark.monotonic_start`, with `now_monotonic` defaulting to `time.monotonic()` (the parameter exists so unit tests drive the clock without sleeping).
- Router: `get_uptime(request: Request) -> UptimeResponse` reads `request.app.state.startup_mark` and returns `UptimeResponse(uptime_seconds=compute_uptime_seconds(mark), started_at=mark.started_at)`. It never calls `capture_startup()`, which is what keeps `started_at` fixed per process.
- App factory: `backend/app/main.py` `create_app()` sets `app.state.startup_mark = capture_startup()` and adds `app.include_router(uptime_router)` after the existing three registrations. The module docstring gains one line naming TEST-07's registration. Nothing else in `main.py` changes (no lifespan change, no CORS change: `GET` is already allowed).
- Repository layer: none, no data access.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters.
- Response: `200 OK`, `application/json`, schema `UptimeResponse` (`backend/app/schemas/uptime.py`):
  - `uptime_seconds`: number (float), `Field(ge=0)`, seconds since the start mark, monotonic clock.
  - `started_at`: string, ISO 8601, timezone-aware UTC, typed `AwareDatetime` (pydantic), constant for the life of the process.

```json
{"uptime_seconds": 42.517, "started_at": "2026-12-06T05:35:43.123456Z"}
```

- Errors: `405 Method Not Allowed` for any method other than GET (FastAPI default). No other error path exists: the endpoint takes no input and touches no database.

## Technology Selection
- Start-time capture and elapsed time (`uptime_service.py`): chose the standard library's `time.monotonic()` and `datetime.now(timezone.utc)` over an installed or new dependency (psutil, process create-time from `/proc`), because the stdlib covers both readings and the criterion asks for application startup, not OS process creation.
- Holding the start mark: chose FastAPI's own `app.state` (installed dependency) over a module-level global, because a per-app value keeps `create_app()` returning independent instances, which `test_create_app_returns_independent_instances` already asserts.
- UTC enforcement on the response (`schemas/uptime.py`): chose pydantic's `AwareDatetime` and `Field(ge=0)` (installed, pydantic 2.13.4) over hand-written validation, because the type and constraint express criteria 2 and 3 in the schema itself.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic model, `uptime_seconds: float = Field(ge=0)`, `started_at: AwareDatetime` (criterion 4).
- [B] backend/app/services/uptime_service.py: `StartupMark`, `capture_startup()`, `compute_uptime_seconds()`.
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router reading `request.app.state.startup_mark`.
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service and the schema, clock injected, no sleeps.
- [B] backend/tests/integration/test_uptime_integration.py: router tests over the full HTTP cycle with `TestClient`.
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus one edge case.
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/TEST-07/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import `capture_startup` and the uptime router, set `app.state.startup_mark = capture_startup()` in `create_app()`, register the router, add TEST-07 to the docstring.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route` and `test_create_app_captures_startup_mark`.

No lockfile changes: the feature adds no dependency. No `README.md` or `docs/DEVELOPMENT.md` change: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `uptime_service` (capture produces a UTC-aware instant, elapsed time from an injected monotonic clock is zero at the start instant and grows as the clock advances) and `UptimeResponse` (rejects a negative `uptime_seconds` and a naive `started_at`, serialises `started_at` with a UTC designator). Also `create_app()` registers `/api/uptime` and sets a start mark.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`, existing `test_main_unit.py`)
- Integration tests: `GET /api/uptime` over the real HTTP cycle: 200 with exactly the two keys and their types, `started_at` identical across two requests, `uptime_seconds` larger on the second of two calls one simulated second apart (the service's monotonic clock monkeypatched, so no real sleep), the OpenAPI response for the route references `UptimeResponse`, and `POST` answers 405. No database is needed; tests use the session `client` fixture from `backend/tests/conftest.py`, or a fresh `create_app()` where the clock is patched.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. E2E is ENABLED in `CLAUDE.md`, but no criterion involves navigation or interaction through the UI and no frontend consumes `/api/uptime`, so the tier is not warranted (`testing_standards.md` Section 6, fourth question asked per criterion); an E2E test calling the API directly is a router integration test (Section 5).
  - Directory: e2e/tests/
  - File: none (`{feature_id}_{slug}.spec.ts` would be `TEST-07_uptime_endpoint.spec.ts`; not produced)
- UAT scenarios: Gherkin scenarios for the four criteria plus one edge case (POST answers 405), verified against the HTTP response, since there is no UI.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at` | verifying it needs no navigation or interaction: no UI consumes the endpoint, it is a router response |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Unit and Integration | `test_compute_uptime_seconds_is_zero_at_startup_instant`, `test_compute_uptime_seconds_increases_as_clock_advances`, `test_uptime_response_rejects_negative_uptime_seconds`, `test_get_uptime_seconds_increases_between_two_calls` | verifying it needs no navigation or interaction: it is service arithmetic on a monotonic clock plus a router response |
| 3 | `started_at` captured once at startup, serialised in UTC with an explicit offset | Unit and Integration | `test_capture_startup_returns_utc_aware_started_at`, `test_uptime_response_rejects_naive_started_at`, `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_create_app_captures_startup_mark` | verifying it needs no navigation or interaction: it is app-factory state and response serialisation |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_uptime_openapi_response_references_uptime_response_schema` | verifying it needs no navigation or interaction: it is a structural property read from the OpenAPI document |

Additional router and wiring coverage, not mapped to a criterion: `test_post_uptime_returns_405_method_not_allowed` (the endpoint's only error case, `testing_standards.md` Section 4 integration row) and `test_create_app_registers_uptime_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with both fields | covered at Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/uptime`, Then the status is 200 and the body has `uptime_seconds` (number) and `started_at` (ISO 8601 string) |
| 2 | `uptime_seconds` non-negative and increasing | covered at Unit and Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/uptime` twice one second apart, Then both values are at least 0 and the second is greater than the first |
| 3 | `started_at` fixed per process, UTC with offset | covered at Unit and Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/uptime` twice, Then `started_at` is identical and ends in `Z` or `+00:00`; When the backend restarts, Then `started_at` changes and `uptime_seconds` resets near 0 |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When I read `/openapi.json`, Then the `/api/uptime` GET 200 response references the `UptimeResponse` schema |

## Manual verification plan
No criterion is verifiable through the UI: no frontend consumes `GET /api/uptime`, so every check reads the HTTP response with `curl` against the compose stack, whose backend is published on host port `8010` (`docker-compose.yml`).

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: Docker running; repository on branch `feature/TEST-07-uptime-endpoint`; from the repository root, `docker compose up -d --build` has completed and `docker compose ps` shows `backend` running and `db` healthy.
1. In a terminal run `curl -i http://localhost:8010/api/uptime` → the first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body → it has exactly two keys: `uptime_seconds`, a number such as `12.84`, and `started_at`, a string such as `"2026-12-06T05:35:43.123456Z"`.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: criterion 1 verified, stack still up.
1. Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` → two JSON bodies print, one per line.
2. Compare the two `uptime_seconds` values → both are 0 or greater, and the second is larger than the first by roughly 1 (for example `20.11` then `21.13`).

### Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset
Prerequisites: criterion 2 verified, stack still up.
1. Look at the two bodies from criterion 2 → `started_at` is character-for-character identical in both.
2. Read the end of `started_at` → it ends in `Z` or `+00:00`, and the time is the backend's start time in UTC (compare with `date -u`: it is earlier than now by about `uptime_seconds`).
3. Run `docker compose restart backend`, wait until `docker compose ps` shows `backend` running, then run `curl -s http://localhost:8010/api/uptime` → `started_at` is now later than the value from step 1, and `uptime_seconds` is small (a few seconds), confirming the mark is taken at startup and not per request.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Not a runtime behaviour; the observable checks are the source file and the OpenAPI document.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` path → its GET `200` response schema references `#/components/schemas/UptimeResponse`.
3. From the repository root run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test, and the command exits 0.
