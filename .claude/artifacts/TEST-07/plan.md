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
- Comment (tracker, 36 comments of the form "mayker-dev: PR opened for TEST-07 — {url}"): framework-written links to PRs from earlier sandbox runs, all closed, branches gone → Addressed by: not acted on because they carry no requirement, only history.
- Comment (tracker, 2026-09-14): "GET /api/uptime returns {\"uptime_seconds\": <number>, \"started_at\": \"<ISO 8601 UTC +00:00>\"}. [...] It claimed the OpenAPI schema documents started_at as string with format: date-time. Probing the generated schema showed a bare {\"type\": \"string\"} [...] started_at is captured at module import, which equals process start only because the Dockerfile launches a single uvicorn process with --factory and no --workers." → Addressed by: describes a previous build whose code was reset, so it is history rather than a requirement. Two lessons taken: (a) the plan serialises `started_at` with an explicit `+00:00` offset (Pydantic 2.13 would otherwise emit `Z`), and the Manual verification plan does not claim an OpenAPI `format: date-time` for the field; (b) the plan captures the start time in `create_app()` (the factory uvicorn calls once per process at startup, see `backend/Dockerfile`), and records the multi-worker residual under Plan Overview → Assumptions rather than designing for workers no deployment has.
- Comment (tracker, 2026-09-07): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). [...] Code revert pending [...] Do not run /deliver against this item until that revert has merged." → Addressed by: not acted on because the current tree has no uptime code (no `backend/app/routers/uptime.py`, no uptime schema or service, `main.py` registers only version, notes and health), so the revert has evidently landed; this plan builds the endpoint fresh.

## Plan Overview
Backend only. A new `GET /api/uptime` endpoint following the existing Router to Service layering used by the version endpoint (TEST-05): a Pydantic response schema in `backend/app/schemas/uptime.py`, a small service in `backend/app/services/uptime_service.py` that captures the process start (a UTC wall-clock timestamp plus a monotonic reading) and computes elapsed seconds, and a router in `backend/app/routers/uptime.py` registered in `backend/app/main.py`. No database, no repository, no frontend, no external API.

Assumptions (recorded, not blocking):
1. "Application startup" is `create_app()`: the Dockerfile starts uvicorn with `app.main:create_app --factory` and no `--workers`, so the factory runs once per served process. `create_app()` stores the captured start on `app.state.process_start`; the router reads it from `request.app.state`. Each app instance therefore owns its start time, it is never recomputed per request, and tests that build a fresh app get a fresh start. Residual: if the deployment ever gains multiple workers, each worker reports its own start; that is out of scope here.
2. `uptime_seconds` is computed from `time.monotonic()` (elapsed since the captured monotonic reading), not from wall-clock subtraction, so a system clock adjustment cannot make it decrease or go negative. It is clamped at `0.0` as a guard and returned as a float (JSON number).
3. "Serialised in UTC with an explicit offset" is read as the `+00:00` suffix (`2026-12-04T14:58:40.123456+00:00`), produced by `datetime.isoformat()` on a UTC-aware value. Pydantic's default `Z` suffix is a UTC designator rather than a numeric offset, so the schema uses a JSON-mode `field_serializer`.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/uptime`, returns `UptimeResponse` (200). Router `APIRouter(prefix="/api", tags=["uptime"])` in `backend/app/routers/uptime.py`, mirroring `backend/app/routers/version.py`. The handler takes `request: Request`, reads `request.app.state.process_start`, and returns `UptimeResponse(uptime_seconds=uptime_service.uptime_seconds(start), started_at=start.started_at)`.
- Service layer: `backend/app/services/uptime_service.py`
  - `ProcessStart`: frozen dataclass with `started_at: datetime` (UTC-aware) and `monotonic_start: float`.
  - `capture_process_start() -> ProcessStart`: returns `ProcessStart(started_at=datetime.now(timezone.utc), monotonic_start=time.monotonic())`.
  - `uptime_seconds(start: ProcessStart) -> float`: returns `max(0.0, time.monotonic() - start.monotonic_start)`. The service imports `monotonic` and `datetime` at module level so unit tests can monkeypatch them on the module, the same pattern `test_version_service_unit.py` uses.
- Schema: `backend/app/schemas/uptime.py`, `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: AwareDatetime`, plus `@field_serializer("started_at", when_used="json")` returning `value.astimezone(timezone.utc).isoformat()`.
- App factory: `create_app()` in `backend/app/main.py` sets `app.state.process_start = capture_process_start()` and adds `app.include_router(uptime_router)` after the existing three registrations; the module docstring gains TEST-07 in its list of registered routers. Nothing else in `main.py` changes (lifespan, CORS and the other routers untouched).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/uptime`
- Request: no body, no query parameters.
- Response: 200, `application/json`:

```json
{"uptime_seconds": 12.483201, "started_at": "2026-12-04T14:58:40.123456+00:00"}
```

  `uptime_seconds` is a non-negative JSON number (float); `started_at` is an ISO 8601 string in UTC ending in `+00:00`, identical on every call to the same running process. Any other method on the path returns FastAPI's 405.

## Technology Selection
- Start-time capture and elapsed time (`uptime_service.py`): chose the standard library's `datetime.now(timezone.utc)` and `time.monotonic()` over any third-party clock or process-info dependency (for example `psutil` process create time), because the stdlib covers both needs and no new dependency is warranted.
- UTC-offset serialisation (`UptimeResponse.started_at`): chose Pydantic's built-in `AwareDatetime` and `field_serializer` (installed dependency, pydantic 2.13.4 in `backend/uv.lock`) over a hand-written string field or custom JSON encoder, because the installed library validates timezone-awareness and serialises in one decorator.
- Router (`routers/uptime.py`): FastAPI's `APIRouter` (installed) over anything new; no alternative needed.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema (criterion 4), `started_at` serialised with a `+00:00` offset (criterion 3)
- [B] backend/app/services/uptime_service.py: `ProcessStart`, `capture_process_start()`, `uptime_seconds()`
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for the uptime service
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for the response schema's validation and serialisation
- [B] backend/tests/integration/test_uptime_integration.py: router integration tests over the real HTTP cycle
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-07/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: capture the process start in `create_app()` onto `app.state.process_start`, register the uptime router, docstring mentions TEST-07
- [B] backend/tests/unit/test_main_unit.py: assert the uptime route is registered and that each app instance captures its own UTC start time
No lockfile changes: no dependency is added or changed.
No `README.md` or `docs/DEVELOPMENT.md` edit: neither lists endpoints, and this feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: service (`capture_process_start` returns a UTC-aware start, `uptime_seconds` returns monotonic elapsed time and clamps at zero), schema (rejects negative uptime and naive datetimes, serialises `started_at` with `+00:00` even when given a non-UTC aware datetime), app factory (route registered, start stored on `app.state`).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: the real HTTP request/response cycle through `TestClient` (the session `client` fixture in `backend/tests/conftest.py`, or a fresh `create_app()` where a test needs its own start): 200 and body shape, two calls one second apart (a real `time.sleep(1)`, since the criterion is about real elapsed time), identical `started_at` across calls, `+00:00` suffix, OpenAPI documents the `UptimeResponse` schema, and 405 on POST. No database is needed; these tests do not use the database fixtures.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. Every criterion is an API behaviour with no navigation or interaction through the UI, so the E2E tier is not warranted (see Criterion coverage); no spec file is created.
  - Directory: e2e/tests/
  - File: none (would be TEST-07_uptime_endpoint.spec.ts)
- UAT scenarios: one Gherkin scenario per criterion plus one edge-case scenario (POST returns 405), written against the HTTP API.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_post_uptime_returns_405_method_not_allowed`, `test_create_app_registers_uptime_route` | verifying it needs no navigation or interaction: it is a router response over HTTP |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_uptime_seconds_returns_monotonic_elapsed_time`, `test_uptime_seconds_clamps_to_zero_when_clock_reads_before_start` | verifying it needs no navigation or interaction: it is an API value over time, plus a service computation |
| 3 | `started_at` captured once at startup, not recomputed per request, UTC with explicit offset | Integration | `test_get_uptime_started_at_is_identical_across_calls`, `test_get_uptime_started_at_is_utc_with_explicit_offset`, `test_capture_process_start_returns_utc_aware_datetime`, `test_create_app_stores_process_start_on_app_state`, `test_uptime_response_serialises_started_at_with_utc_offset` | verifying it needs no navigation or interaction: it is a startup capture and a serialisation rule |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_uptime_response_rejects_negative_uptime_seconds`, `test_uptime_response_rejects_naive_started_at`, `test_openapi_documents_uptime_response_schema` | verifying it needs no navigation or interaction: it is a schema definition, checked on the model and on the generated OpenAPI document |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has exactly `uptime_seconds` (number) and `started_at` (string) |
| 2 | non-negative and increasing | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice one second apart, Then both values are at least 0 and the second is greater than the first |
| 3 | captured once, UTC with explicit offset | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then `started_at` is identical and ends in `+00:00`; When the backend restarts, Then `started_at` changes and `uptime_seconds` drops |
| 4 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend is running, When I GET /openapi.json, Then the uptime path's 200 response references the `UptimeResponse` schema |

## Manual verification plan
This feature has no UI; every criterion is verified against the HTTP API with `curl` from a terminal. The backend serves on `http://localhost:8010` under `docker compose up` (README.md).

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running (`docker compose up` from the repository root) and `curl` is available.
1. Run `curl -s -i http://localhost:8010/api/uptime` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body of the same response → it is one JSON object with exactly two keys, `uptime_seconds` holding a number such as `37.512004` and `started_at` holding a string such as `"2026-12-04T14:58:40.123456+00:00"`.
3. Run `curl -s -i -X POST http://localhost:8010/api/uptime` → the status line reads `405 Method Not Allowed`.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` → two JSON objects print.
2. Compare the two `uptime_seconds` values → both are 0 or greater, and the second is larger than the first by roughly 1 (for example `40.10` then `41.12`).
3. Run the integration tests with `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py` → the summary line reports no failed or errored test and the command exits 0.

### Criterion 3: `started_at` is captured once at startup, not recomputed per request, and is UTC with an explicit offset
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` three times a few seconds apart → `started_at` is the exact same string in all three responses while `uptime_seconds` grows.
2. Read `started_at` → it ends in `+00:00` (not `Z`, and no local offset such as `+01:00`), and the time it shows is when you started the stack, in UTC.
3. Run `docker compose restart backend`, wait until `curl -s http://localhost:8010/api/uptime` answers again → `started_at` is now a later time than in step 1 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process.

### Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `backend/app/schemas/uptime.py` → it defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`.
2. Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` path → its `get` 200 response schema is `{"$ref": "#/components/schemas/UptimeResponse"}`, and `components.schemas.UptimeResponse.properties` lists `uptime_seconds` and `started_at`.
3. Run the unit tests with `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_uptime_service_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
