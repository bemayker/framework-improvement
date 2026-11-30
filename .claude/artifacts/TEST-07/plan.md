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

Source: ClickUp task 123k99ctgcg (tracker status "to do"), depends_on TEST-01 (done). Not the scaffold item.

## Acceptance Criteria
- [ ] 1. `GET /api/uptime` returns 200 with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`.
- [ ] 2. `uptime_seconds` is a non-negative number and increases between two calls a second apart.
- [ ] 3. `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`.

## Re-Plan Feedback
<!-- First plan. The item carries 35 top-level tracker comments and 0 threaded replies; there are no PR review comments (no PR yet) and no merged-since verdict (fresh branch from origin/main dc046b6a). None of the comments changes the plan; each group is recorded with its reason. -->
- Comment (tracker): 33 framework-generated "PR opened for TEST-07" link comments from earlier runs → not acted on because they are links to past PRs, not requirements, and carry no change to the feature text.
- Comment (tracker): operator note of 2026-09-07 about a sandbox state reset and a revert precondition for a past measured run → not acted on because a later comment records that revert as merged, so the precondition is satisfied and nothing in it bears on this feature's scope.
- Comment (tracker): a past `/deliver` run's report on its own since-reverted build of TEST-07 → not acted on because that code is absent from main (the files below do not exist on dc046b6a), so this plan builds the feature from the description alone.
- Merged since the last plan: n/a (fresh plan, branched from current main dc046b6a).

## Plan Overview
Backend-only. Adds `GET /api/uptime`, following the existing version and health slices (router, service, schema, each in its own module):

- A service module `app/services/uptime_service.py` that captures the process start once, at module import (which happens when `app.main` is imported by uvicorn or the test client, i.e. at application startup), as two stdlib values: a timezone-aware UTC wall-clock datetime (`started_at`) and a `time.monotonic()` reading. `get_uptime()` returns a frozen `UptimeReport` dataclass whose `uptime_seconds` is the monotonic difference, so it is non-negative and never jumps when the wall clock is adjusted.
- A Pydantic schema `UptimeResponse` in `app/schemas/uptime.py` (`uptime_seconds: float` constrained `ge=0`, `started_at: datetime`) with a field serializer that always emits `started_at` converted to UTC with an explicit `+00:00` offset.
- A router `app/routers/uptime.py` (`APIRouter(prefix="/api", tags=["uptime"])`, `GET /uptime`, `response_model=UptimeResponse`), mapping the report to the schema with no logic of its own.
- Registration in `app/main.py` (one import, one `include_router`, docstring line), plus a route-registration assertion in the existing `test_main_unit.py`.

No database, no repository, no migration, no new dependency, no frontend.

Scope assumptions (recorded per `user_story_alignment.md` Section 4, no blocking question):
1. "Application startup" is read as process start, captured when the service module is first imported. That import happens once per process (uvicorn importing `app.main`), so every `create_app()` call in the same process reports the same `started_at`, which is what "how long the process has been running" means. Capturing it in the FastAPI lifespan instead was rejected: the existing tests deliberately build un-managed `TestClient(app)` instances that never run the lifespan (`test_health_integration.py`), and an endpoint that fails without lifespan would break that pattern.
2. "Explicit offset" is read as a numeric `+00:00` offset. Pydantic 2.13 (installed, `backend/uv.lock`) serialises a UTC datetime with a `Z` suffix by default; `Z` is a UTC designator rather than a numeric offset, so the schema serialises with `isoformat()` after converting to UTC, which yields `+00:00` unambiguously.
3. `uptime_seconds` is returned as an unrounded float (seconds with sub-second precision). The criterion asks for "a number"; no rounding is specified, so none is added.
4. No other method, query parameter, caching header or authentication is added (no gold plating, `user_story_alignment.md` Section 3).

## Frontend Plan
No frontend changes required.

Design reference notes: not applicable, the feature has no UI (Design Reference mode NONE).

## Backend Plan
- Endpoints: `GET /api/uptime`, returns the process uptime and start timestamp (200, `UptimeResponse`). Read-only; any other method gets FastAPI's 405.
- Service layer: `app/services/uptime_service.py`. Module constants `PROCESS_STARTED_AT = datetime.now(timezone.utc)` and `_PROCESS_STARTED_MONOTONIC = time.monotonic()`, both evaluated once at import. `UptimeReport` frozen dataclass (`uptime_seconds: float`, `started_at: datetime`), the same shape as `HealthReport` in `health_service.py`. `get_uptime() -> UptimeReport` computes `time.monotonic() - _PROCESS_STARTED_MONOTONIC` per call and returns the constant `PROCESS_STARTED_AT` unchanged. `time.monotonic` is referenced through the `time` module (not imported by name) so unit tests can monkeypatch it, as the version tests monkeypatch `version_service.version`. Module docstring states why monotonic is used for the duration and wall clock only for the timestamp. No logging needed: there is no failure path.
- Schema: `app/schemas/uptime.py`, `UptimeResponse(BaseModel)` with `uptime_seconds: float = Field(ge=0)` and `started_at: datetime`, plus `@field_serializer("started_at")` returning `value.astimezone(timezone.utc).isoformat()`. Docstring names `GET /api/uptime`.
- Router: `app/routers/uptime.py`, `router = APIRouter(prefix="/api", tags=["uptime"])`; `@router.get("/uptime", response_model=UptimeResponse) def get_uptime_endpoint() -> UptimeResponse` builds `UptimeResponse(uptime_seconds=report.uptime_seconds, started_at=report.started_at)` from `uptime_service.get_uptime()`. Sync `def`, like the version router.
- Registration: `app/main.py` imports `router as uptime_router` from `app.routers.uptime` and calls `app.include_router(uptime_router)` after the existing three; the module docstring gains one sentence naming TEST-07's uptime router.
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
{
  "uptime_seconds": 3725.418392,
  "started_at": "2026-11-30T10:46:01.512903+00:00"
}
```

  `uptime_seconds`: number, `>= 0`, grows with wall time between calls. `started_at`: ISO 8601 string, always UTC with the explicit `+00:00` offset, identical on every call within one process. Any non-GET method answers 405 (FastAPI default).

## Technology Selection
- Process start timestamp (`started_at`): chose stdlib `datetime.now(timezone.utc)` captured once at module import over a new dependency or a FastAPI lifespan hook, because the stdlib covers it and the lifespan does not run for the un-managed test clients the suite already uses.
- Elapsed-time computation (`uptime_seconds`): chose stdlib `time.monotonic()` difference over subtracting wall-clock datetimes, because a monotonic clock cannot go backwards on an NTP adjustment, which is what keeps the value non-negative (criterion 2) without a clamp.
- UTC-offset serialisation: chose Pydantic's own `field_serializer` (installed, pydantic 2.13) with stdlib `isoformat()` over Pydantic's default datetime serialisation, because the default emits `Z` rather than a numeric offset (assumption 2).
- Non-negativity contract: chose Pydantic's installed `Field(ge=0)` over a hand-written validator.
- `UptimeReport` value object: chose stdlib `dataclasses.dataclass(frozen=True)`, as `HealthReport` does; no alternative needed.
- No new dependency is added, so no dependency manifest or lockfile changes.

## File Manifest
### New files
- [B] backend/app/services/uptime_service.py: process start capture (UTC datetime and monotonic reading at import) and `get_uptime()` returning `UptimeReport`
- [B] backend/app/schemas/uptime.py: `UptimeResponse` Pydantic schema with `ge=0` and the `+00:00` UTC serializer for `started_at`
- [B] backend/app/routers/uptime.py: `GET /api/uptime` router mapping the service report onto `UptimeResponse`
- [B] backend/tests/unit/test_uptime_service_unit.py: unit tests for `get_uptime()` and the captured start values (monkeypatched monotonic clock)
- [B] backend/tests/unit/test_uptime_schema_unit.py: unit tests for `UptimeResponse` serialisation and validation
- [B] backend/tests/integration/test_uptime_integration.py: full HTTP cycle tests for `GET /api/uptime`
- [G] e2e/uat/scripts/TEST-07_uptime_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-07/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes
- [G] e2e/uat/scenarios/TEST-07_uptime_endpoint.feature: Gherkin scenarios, one per criterion plus one edge case (UAT Generation ENABLED)

### Modified files
- [B] backend/app/main.py: import and `include_router` the uptime router; one docstring sentence naming TEST-07
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_uptime_route`

No lockfile changes: the feature adds no dependency. No `README.md` or `docs/DEVELOPMENT.md` edit: the feature changes no project structure, run configuration, dependency or test infrastructure, only adds one endpoint inside the existing layout.

## Testing Strategy
- Unit tests: service and schema, in isolation (no app, no database).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_uptime_service_unit.py`, `test_uptime_schema_unit.py`), plus one test added to the existing `test_main_unit.py`.
  - `test_uptime_service_unit.py`: `test_get_uptime_returns_seconds_elapsed_since_process_start` (happy path: monkeypatch `uptime_service.time.monotonic` to start + 42.5, assert 42.5), `test_get_uptime_returns_zero_when_no_time_has_elapsed` (edge: monotonic equals the captured start, assert 0.0), `test_get_uptime_returns_the_same_started_at_on_every_call` (two calls with a monkeypatched clock advanced between them; `started_at` identical and equal to `PROCESS_STARTED_AT`), `test_process_started_at_is_timezone_aware_utc` (`utcoffset()` is zero, not naive).
  - `test_uptime_schema_unit.py`: `test_uptime_response_serialises_started_at_with_explicit_utc_offset` (`model_dump(mode="json")["started_at"]` ends with `+00:00`), `test_uptime_response_converts_non_utc_started_at_to_utc` (edge: a `+02:00` input serialises as the same instant at `+00:00`), `test_uptime_response_rejects_negative_uptime_seconds` (error: `uptime_seconds=-1` raises `ValidationError`).
  - `test_main_unit.py`: `test_create_app_registers_uptime_route` (`/api/uptime` in the app's custom paths, using the file's existing `_collect_route_paths`).
- Integration tests: router through the full HTTP cycle with the session `client` fixture from `backend/tests/conftest.py` (no database needed by the endpoint).
  - Directory: backend/tests/integration/
  - `test_uptime_integration.py`: `test_get_uptime_returns_200_with_uptime_seconds_and_started_at` (status 200, exactly the two keys, `uptime_seconds` is an int or float and `>= 0`, `started_at` parses with `datetime.fromisoformat`), `test_get_uptime_seconds_increases_between_calls_a_second_apart` (two requests separated by `time.sleep(1.1)`; second minus first `>= 1.0`; a deliberate one-second wait because the criterion is defined in wall time, and the unit tier covers the arithmetic deterministically), `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_serialised_in_utc_with_explicit_offset` (string ends with `+00:00` and parsed `utcoffset()` is zero), `test_get_uptime_openapi_declares_uptime_response_schema` (`/openapi.json` 200 response for `GET /api/uptime` references `#/components/schemas/UptimeResponse`), `test_post_uptime_returns_405_method_not_allowed` (error case).
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the feature has no UI, so no spec file is written (E2E toggle ENABLED, but `testing_standards.md` Section 6's fourth question answers no for every criterion).
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (a POST answers 405), verifying through the HTTP API.
  - Directory: e2e/uat/scenarios/ (Gherkin), e2e/uat/scripts/ (manual script)

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | Integration | `test_get_uptime_returns_200_with_uptime_seconds_and_started_at`, `test_create_app_registers_uptime_route` | Verifying it needs no navigation or interaction: it is a router response shape, with no UI. |
| 2 | `uptime_seconds` is non-negative and increases between two calls a second apart | Integration | `test_get_uptime_seconds_increases_between_calls_a_second_apart`, `test_get_uptime_returns_seconds_elapsed_since_process_start`, `test_get_uptime_returns_zero_when_no_time_has_elapsed`, `test_uptime_response_rejects_negative_uptime_seconds` | Verifying it needs no navigation or interaction: it is service arithmetic plus an HTTP behaviour over time, with no UI. |
| 3 | `started_at` captured once at startup, serialised in UTC with an explicit offset | Integration | `test_get_uptime_started_at_is_identical_across_requests`, `test_get_uptime_started_at_is_serialised_in_utc_with_explicit_offset`, `test_get_uptime_returns_the_same_started_at_on_every_call`, `test_process_started_at_is_timezone_aware_utc`, `test_uptime_response_serialises_started_at_with_explicit_utc_offset`, `test_uptime_response_converts_non_utc_started_at_to_utc` | Verifying it needs no navigation or interaction: it is a value captured at import and a serialisation rule, with no UI. |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_get_uptime_openapi_declares_uptime_response_schema` | Verifying it needs no navigation or interaction: it is the router's declared response model, read from the OpenAPI document. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime, Then the status is 200 and the body has exactly `uptime_seconds` and `started_at` |
| 2 | `uptime_seconds` non-negative and increasing | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice a second apart, Then both values are >= 0 and the second is larger by at least 1 |
| 3 | `started_at` captured once, UTC with explicit offset | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/uptime twice, Then `started_at` is identical and ends with `+00:00`; When the backend restarts, Then `started_at` moves forward and `uptime_seconds` resets near 0 |
| 4 | Response body defined by a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When I read /openapi.json, Then GET /api/uptime's 200 response references the `UptimeResponse` schema |
| Edge | Non-GET method is rejected | covered at Integration (`test_post_uptime_returns_405_method_not_allowed`) | Given the backend is running, When I POST /api/uptime, Then the status is 405 |

## Manual verification plan
<!-- The feature has no UI. Each block is verified through the HTTP API with curl against the running stack (backend published on http://localhost:8010 by docker-compose.yml), plus the test files that cover it. -->
### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`
Prerequisites: the stack is running (`docker compose up -d --build` at the repo root) and `docker compose ps` shows the backend service up on port 8010.
1. In a terminal, run `curl -i http://localhost:8010/api/uptime` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body → it is a JSON object with exactly two keys, `uptime_seconds` (a number such as `12.84`) and `started_at` (a string such as `2026-11-30T10:46:01.512903+00:00`), and nothing else.
3. Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` (for example `40.21`) → the value is 0 or greater.
2. Wait about one second, then run the same command again → `uptime_seconds` is larger than the first value by at least 1 (for example `41.35`).
3. Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/unit/test_uptime_schema_unit.py` → the run passes: no failed or errored test on its summary line, exit code 0.

### Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart, and compare `started_at` → it is byte-for-byte identical in both responses, while `uptime_seconds` has grown.
2. Read the end of `started_at` → it ends with `+00:00` (not `Z`, and not a local offset such as `+01:00`), and the time is the UTC time the backend container started, not the current time.
3. Run `docker compose restart backend`, wait until `docker compose ps` shows it up, then run `curl -s http://localhost:8010/api/uptime` → `started_at` is now later than the value noted in step 1 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process.

### Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` under the `uptime` tag → the 200 response's schema is named `UptimeResponse`, with fields `uptime_seconds` (number, minimum 0) and `started_at` (string, date-time).
2. Open `backend/app/schemas/uptime.py` in the editor → it defines `class UptimeResponse(BaseModel)` with those two fields, and `backend/app/routers/uptime.py` declares `response_model=UptimeResponse`.

### Edge case: a non-GET method is rejected
Prerequisites: as Criterion 1.
1. Run `curl -i -X POST http://localhost:8010/api/uptime` → the status line reads `405 Method Not Allowed`.
