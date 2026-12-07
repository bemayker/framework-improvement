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
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). Built and merged in measured run 2 by /deliver (PR #26, squash ffbfc12 on main). ... Code revert pending: the operator reverts ffbfc12 (with 8794a99 and a9695cc) on the sandbox main in one chore/* PR before the run. Do not run /deliver against this item until that revert has merged." → Addressed by: verifying main as it stands rather than assuming. On `feature/TEST-07-uptime-endpoint` (branched from current `origin/main`, tip 8f872850) no uptime code exists: `grep -i uptime` over `backend/app`, `backend/tests`, `frontend/src`, `e2e`, `README.md` and `docs/` finds only historical run reports under `docs/runs/`, `backend/app/main.py` registers only the version, notes and health routers, and there is no `backend/app/schemas/uptime.py`, `routers/uptime.py` or `services/uptime_service.py`. The revert the comment anticipates has therefore landed, and this plan creates every file from scratch. The comment's operational instruction (do not run `/deliver` against this item until the revert merges) governs `/deliver`, not `/plan-feature`, and is already satisfied by the state above, so it changes no plan content.
- Assumption (ambiguity in criterion 3, recorded per `user_story_alignment.md` Section 4): "serialised in UTC with an explicit offset" is read as the numeric offset `+00:00` (e.g. `2026-12-07T16:52:29.123456+00:00`). Pydantic's default for a UTC datetime is the `Z` suffix; this plan serialises with `datetime.isoformat()` after `astimezone(UTC)` so the offset is the explicit `+00:00` form a reader cannot mistake for a missing one.
- Assumption (ambiguity in criterion 3, "application startup"): startup is the construction of the application by `create_app()`, which is what the backend's launch command calls once per process (`uvicorn app.main:create_app --factory` in `backend/Dockerfile`). The start instant is stored on `app.state`, so each app instance carries its own start and no request recomputes it. The module-level `app = create_app()` in `main.py` (kept unchanged) also captures a start for its own instance; it is unused under the `--factory` launch and harmless.

## Plan Overview
Backend only. One new read-only endpoint, `GET /api/uptime`, built on the project's existing Router, Service and Schema layering (the version and health endpoints are the local precedent; no repository and no database are involved).

- `backend/app/services/uptime_service.py` captures the process start once (a wall-clock UTC instant for `started_at` plus a `time.monotonic()` reading for the elapsed time) and computes uptime from the monotonic clock, so a wall-clock adjustment can never make `uptime_seconds` negative or jump. The result is clamped at zero.
- `backend/app/schemas/uptime.py` defines `UptimeResponse` (Pydantic): `uptime_seconds: float` constrained `ge=0`, `started_at: AwareDatetime` serialised as ISO 8601 in UTC with the `+00:00` offset.
- `backend/app/routers/uptime.py` exposes `GET /api/uptime`, reading the start captured on `request.app.state` and returning `UptimeResponse`.
- `backend/app/main.py` captures the start in `create_app()` (`app.state.process_start`) and registers the uptime router beside the existing ones.

No frontend work, no database, no new dependency, no configuration value.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns 200 with `UptimeResponse`; no request parameters, no database access, answers whether or not `DATABASE_URL` is set.
- Service layer: `backend/app/services/uptime_service.py`
  - `ProcessStart`: frozen dataclass with `started_at: datetime` (timezone-aware, UTC) and `monotonic_start: float`.
  - `capture_process_start() -> ProcessStart`: reads `datetime.now(UTC)` and `time.monotonic()` once.
  - `compute_uptime_seconds(process_start: ProcessStart, now_monotonic: float | None = None) -> float`: returns `max(0.0, now - process_start.monotonic_start)`, with `now` defaulting to `time.monotonic()` (the parameter makes it unit-testable without patching). A negative difference cannot occur on one process's monotonic clock; the clamp guards against a start captured from another clock, and logs a warning when it fires (`coding_standards.md` Section 2.3: unexpected situations are logged with context).
- Router: `backend/app/routers/uptime.py`, `APIRouter(prefix="/api", tags=["uptime"])`, handler `get_uptime(request: Request) -> UptimeResponse` reading `request.app.state.process_start` and calling the service. No business logic in the router (`coding_standards.md` Section 2.2).
- App wiring: `backend/app/main.py` `create_app()` sets `app.state.process_start = capture_process_start()` immediately after constructing the `FastAPI` instance (once per app, never per request) and adds `app.include_router(uptime_router)` after the existing three registrations. The module docstring gains one sentence naming TEST-07's router, in the style of the existing ones.
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query or path parameters.
- Response: 200, `application/json`, schema `UptimeResponse`:

```json
{
  "uptime_seconds": 12.483915,
  "started_at": "2026-12-07T16:52:29.123456+00:00"
}
```

`uptime_seconds` is a JSON number (float, always `>= 0`), seconds elapsed since `started_at` measured on the monotonic clock. `started_at` is an ISO 8601 timestamp in UTC carrying the explicit `+00:00` offset; it is identical on every response from the same process. Any other method on the path returns 405 (FastAPI's default).

## Technology Selection
- Process start capture and elapsed time (`uptime_service.py`): chose the standard library's `datetime.now(UTC)` and `time.monotonic()` over a third-party uptime/process library such as `psutil` (not installed), because two stdlib calls cover the need; monotonic over `time.time()` differences because wall-clock adjustments must not make uptime negative.
- Response schema (`schemas/uptime.py`): chose Pydantic, already installed with FastAPI, with its `AwareDatetime` type and `Field(ge=0)` constraint over hand-written validation, because the installed dependency enforces both the timezone-aware and the non-negative rules natively.
- UTC offset serialisation: chose a Pydantic `field_serializer` returning `value.astimezone(UTC).isoformat()` (stdlib) over Pydantic's default datetime serialisation, because the default writes `Z` and criterion 3 asks for an explicit offset (assumption recorded in Re-Plan Feedback).
- Holding the start per app: chose FastAPI's built-in `app.state` over a module-level global, because it ties the start to the app instance `create_app()` builds and keeps repeated `create_app()` calls (tests, `test_create_app_returns_independent_instances`) independent.
- Router: no stdlib call, native platform feature or installed dependency replaces a route; it is built here on FastAPI's `APIRouter`, already installed.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema, `uptime_seconds` (`ge=0`) and `started_at` (`AwareDatetime`, serialised UTC with `+00:00`)
- [B] backend/app/services/uptime_service.py: `ProcessStart`, `capture_process_start()`, `compute_uptime_seconds()`
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the service
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for the schema's validation and serialisation
- [B] backend/tests/integration/test_uptime_integration.py: HTTP request/response tests for `GET /api/uptime`
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-07/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: capture the process start on `app.state` in `create_app()`, register the uptime router, one docstring sentence
- [B] backend/tests/unit/test_main_unit.py: add a route-registration test for `/api/uptime` and one for the captured start

No lockfile changes: the feature adds no dependency, so neither `backend/uv.lock` nor `frontend/package-lock.json` is touched.
No documentation update: the feature changes no project structure, run configuration, dependency or test infrastructure, and neither `README.md` nor `docs/DEVELOPMENT.md` lists the API's endpoints, so build-feature Section 15's condition is not met.

## Testing Strategy
- Unit tests: service and schema in isolation, clock values injected or monkeypatched (no real waiting); app factory wiring.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`, `test_uptime_schema_unit.py`, existing `test_main_unit.py`)
  - Service: `test_capture_process_start_returns_utc_aware_started_at` (happy path), `test_compute_uptime_seconds_returns_elapsed_monotonic_seconds` (happy path), `test_compute_uptime_seconds_is_zero_at_the_start_instant` (edge), `test_compute_uptime_seconds_clamps_a_negative_difference_to_zero` (error case).
  - Schema: `test_uptime_response_serialises_started_at_in_utc_with_explicit_offset`, `test_uptime_response_converts_a_non_utc_started_at_to_utc`, `test_uptime_response_rejects_negative_uptime_seconds`, `test_uptime_response_rejects_a_naive_started_at`.
  - App factory: `test_create_app_registers_uptime_route`, `test_create_app_captures_process_start_once_per_app`.
- Integration tests: the full HTTP cycle through `TestClient` against `create_app()` (no database needed; the endpoint never touches one).
  - Directory: backend/tests/integration/
  - File: test_uptime_integration.py
  - `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_get_uptime_increases_between_two_calls_a_second_apart` (a real one-second `time.sleep` between two requests, the criterion's own wording; asserts the second value is greater than the first), `test_get_uptime_returns_the_same_started_at_on_every_request`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_get_uptime_response_schema_is_uptime_response` (the OpenAPI document's 200 response for `/api/uptime` references `UptimeResponse`), `test_post_uptime_returns_405_method_not_allowed` (the router's error case, as for `/api/version`).
- E2E tests: not warranted. No frontend consumes `GET /api/uptime` and no criterion involves navigation or interaction (`testing_standards.md` Section 6), so no spec is written; the E2E toggle is ENABLED but has nothing to cover here.
  - Directory: e2e/tests/
  - File: none for this feature (the naming would be TEST-07_uptime_endpoint.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (a non-GET method is refused), verified with `curl` against the running stack.
  - Directory: e2e/uat/scenarios/ (scenarios), e2e/uat/scripts/ (manual script)

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_create_app_registers_uptime_route` | verifying it needs no navigation or interaction: no UI consumes the endpoint, it is a router response |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_increases_between_two_calls_a_second_apart`, `test_compute_uptime_seconds_clamps_a_negative_difference_to_zero`, `test_uptime_response_rejects_negative_uptime_seconds` | verifying it needs no navigation or interaction: it is a router response over time plus a service and schema rule |
| 3 | `started_at` captured once at startup, serialised in UTC with an explicit offset | Integration | `test_get_uptime_returns_the_same_started_at_on_every_request`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_create_app_captures_process_start_once_per_app`, `test_uptime_response_serialises_started_at_in_utc_with_explicit_offset` | verifying it needs no navigation or interaction: it is app wiring and a serialisation rule |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_uptime_response_schema_is_uptime_response`, `test_uptime_response_rejects_a_naive_started_at` | verifying it needs no navigation or interaction: it is the route's declared response model |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET `/api/uptime`, Then the status is 200 and the body has exactly `uptime_seconds` (number) and `started_at` (string) |
| 2 | `uptime_seconds` non-negative and increasing | covered at Integration, see Criterion coverage | Given the backend is running, When I GET `/api/uptime` twice a second apart, Then both values are >= 0 and the second is greater |
| 3 | `started_at` captured once, UTC with explicit offset | covered at Integration, see Criterion coverage | Given the backend is running, When I GET `/api/uptime` twice, Then `started_at` is identical and ends in `+00:00`; When the backend restarts, Then `started_at` changes |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When I read `/openapi.json`, Then the 200 response of `GET /api/uptime` references the `UptimeResponse` schema |

## Manual verification plan
No criterion is verifiable through the UI: no frontend screen consumes `GET /api/uptime`. The observable check for each one is the HTTP response, read with `curl` in a terminal, plus the source and test files for criterion 4.

Common prerequisites: Docker and Docker Compose running; the repository on branch `feature/TEST-07-uptime-endpoint`; nothing else bound to host port 8010; from the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running.

### Criterion 1: `GET /api/uptime` returns 200 with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`
Prerequisites: the common prerequisites above.
1. In a terminal, run `curl -i http://localhost:8010/api/uptime` → the first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the response body → it is a JSON object with exactly two keys, `uptime_seconds` and `started_at`, for example `{"uptime_seconds":42.8173,"started_at":"2026-12-07T16:52:29.123456+00:00"}`; `uptime_seconds` is an unquoted number and `started_at` is a quoted string.

### Criterion 2: `uptime_seconds` is a non-negative number and increases between two calls a second apart
Prerequisites: the common prerequisites above.
1. Run `curl -s http://localhost:8010/api/uptime` and note the `uptime_seconds` value (for example `42.8173`) → the value is 0 or greater.
2. Wait about one second, then run `curl -s http://localhost:8010/api/uptime` again → `uptime_seconds` is greater than the value noted in step 1, by roughly one second plus the time it took you to type the command.
3. Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_uptime_service_unit.py` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 3: `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset
Prerequisites: the common prerequisites above.
1. Run `curl -s http://localhost:8010/api/uptime` and note `started_at` (for example `2026-12-07T16:52:29.123456+00:00`) → the value ends in `+00:00`, the explicit UTC offset.
2. Wait about five seconds and run the same command again → `started_at` is exactly the same string as in step 1, while `uptime_seconds` has grown by about five.
3. Compare `started_at` with the backend's start time: run `docker compose ps backend` and read its status (for example `Up 2 minutes`) → `started_at` lies at or just after the container's start, in UTC (your local clock time minus your UTC offset).
4. Run `docker compose restart backend`, wait until `docker compose ps backend` shows it running, then run `curl -s http://localhost:8010/api/uptime` → `started_at` is a new, later timestamp than the one noted in step 1, still ending in `+00:00`, and `uptime_seconds` is small (a few seconds): the restart is visible, which is the operator use the feature exists for.

### Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the common prerequisites above.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Open `backend/app/routers/uptime.py` → the `GET /uptime` route declares `response_model=UptimeResponse`, imported from `app.schemas.uptime`.
3. Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` → the 200 response's schema is named `UptimeResponse` and lists `uptime_seconds` (number) and `started_at` (string, date-time).
4. Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.
