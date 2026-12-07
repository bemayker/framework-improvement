# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> A small backend feature created 2026-09-07 for measured run 3, Arm D (the re-plan and merged-since-check arm, MDF-008 and MDF-010). It exists to overlap a commit that will land on `main` during the run, not to be independent of it: it registers a router in `backend/app/main.py`, the file TEST-06 and TEST-07 also change.
>
> **What:** `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> **Acceptance criteria:**
> - `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
> - `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
> - The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
> - Unit and integration tests cover the shape, the offset and the per-request freshness.
>
> **Notes:** Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.
>
> (The item's "How the measured run uses this item" section is operator instructions, explicitly not part of the feature, and is not planned here.)

## Acceptance Criteria
- [ ] AC1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] AC2: `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] AC3: The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] AC4: Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
<!-- Two tracker comments, newest first. Both date from 2026-09-14 and describe a main that no longer exists: the sandbox has been reset since. Every claim was checked against this branch (fresh from origin/main at 47585df0) before the plan relied on it. -->
- Comment (tracker, 2026-09-14, newest, an earlier autonomous run's answer, deliver-20260914T095103Z, PR #36): "Insertion point re-checked against main and moved ... GET /api/echo ... already shipped on main in 73e544c ... Offset pinned to +00:00, not Z ... No service module, recorded as a planned deviation ... Delivered: GET /api/time ..." → Addressed by: treated as a record of a previous delivery, not as the state of main. Verified on this branch: FEAT-1's code is absent from `origin/main` (no time or server_time router or schema exists; `backend/app/routers/` holds only health, notes and version), and commit `73e544c8` "feat(TEST-06): Echo endpoint (#35)" exists in the repository but is contained only in `feature/TEST-06-echo-endpoint` and `origin/feature/TEST-06-echo-endpoint`, not in `main` or `origin/main`. So its claims that echo is on main and that FEAT-1 was delivered no longer hold, and this plan re-delivers FEAT-1 in full against main as it stands. Its two design decisions (offset `+00:00` via a `field_serializer`, no service module) are kept because the older comment still asks for them; its insertion point is recomputed below because echo is not there to sit after.
- Comment (tracker, 2026-09-14, older, unresolved, the four-point re-plan request), point 1, "TEST-06 has merged to main (squash 73e544c8, PR #35) ... Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at 47585df0. What changed relative to the comment: TEST-06 is NOT on main (see above), so there is no echo import or registration to slot around. `backend/app/main.py` on main imports `health_router`, `notes_router`, `version_router` in alphabetical order (lines 20-22) and registers them in the order version, notes, health (lines 56-58). FEAT-1 adds `from app.routers.server_time import router as server_time_router` between the notes and version imports (alphabetical, matching the existing block), appends `app.include_router(server_time_router)` as the last registration after `health_router`, and appends one clause naming FEAT-1's server time router to the module docstring after the TEST-02 clause. No existing line is changed. Assumption recorded: if TEST-06 (or any other router item) merges before this builds, the builder keeps the same rule (alphabetical import, registration appended last) and touches no other item's lines.
- Comment (tracker, older), point 2, "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on. The newer comment's primary reason (echo already on main) is now false, so the decision rests on the remaining reasons: the echo endpoint is not in FEAT-1's acceptance criteria (`user_story_alignment.md` Section 3, scope containment), and it is owned by its own open item TEST-06 ("Echo endpoint", branch `feature/TEST-06-echo-endpoint`, which already carries that work), with TEST-11, BUG-05 and CHORE-05 depending on it. Building it inside FEAT-1 would duplicate TEST-06 and collide with its branch on `backend/app/routers/echo.py`, `backend/app/schemas/echo.py` and `main.py`. If the stakeholder wants echo shipped now, the route is merging or rebuilding TEST-06, not widening FEAT-1.
- Comment (tracker, older), point 3, "Pin it now ... decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. It is the literal reading of "explicit offset" and what `datetime.isoformat()` produces for an aware UTC value; Pydantic v2's default JSON serialisation of a UTC datetime would emit `Z`, so the choice lives in the schema as a `field_serializer` on `now` that returns `value.astimezone(timezone.utc).isoformat()`. Asserted as an exact suffix at both tiers: `test_server_time_response_serialises_now_with_plus_zero_offset` (unit: ends with `+00:00`, does not end with `Z`) and `test_get_time_now_has_explicit_utc_offset` (integration: live body suffix plus a parsed `utcoffset()` of zero).
- Comment (tracker, older), point 4, "Do not add a service module for this endpoint ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module. Planned deviation from `coding_standards.md` Section 2.2 (Router, Service, Repository; "NO business logic" in the router): the one clock read lives in the router handler, because reading a clock is neither business logic nor a transactional boundary. Recorded here and under Backend Plan, and the build must restate it in the PR description. Note on provenance: the comment cites "the decision taken on TEST-06", which is not on main; the deviation is taken on the comment's own authority, not on TEST-06 precedent. Residual: the version and health endpoints on main keep their service modules, so two shapes for dependency-free GET endpoints will coexist; this plan does not change them.
- Merged since the last plan: n/a (first plan on this branch, branched from current origin/main at 47585df0).

## Plan Overview
Backend only. One new router module `backend/app/routers/server_time.py` exposing `GET /api/time`, one new Pydantic response schema `backend/app/schemas/server_time.py` (`ServerTimeResponse`), registration of the router in `backend/app/main.py`, and unit plus integration tests. No database, no frontend, no new dependency. The module name `server_time` (not `time`) avoids shadowing the stdlib name inside the package and matches the name the downstream item BUG-01 refers to.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns `ServerTimeResponse` with HTTP 200. Router: `APIRouter(prefix="/api", tags=["time"])`, handler `get_server_time()` declared `@router.get("/time", response_model=ServerTimeResponse)`, matching the shape of `backend/app/routers/version.py`.
- Handler body: `return ServerTimeResponse(now=datetime.now(timezone.utc))`. The clock is read inside the handler on every call, never at import time or in a module-level constant, so each request gets a fresh value (AC2).
- Schema `ServerTimeResponse(BaseModel)` in `backend/app/schemas/server_time.py`:
  - `now: AwareDatetime` (Pydantic's own type, rejects a naive datetime at validation, so "never naive" is enforced by the schema, AC2).
  - `timezone: Literal["UTC"] = "UTC"`.
  - `@field_serializer("now")` returning `value.astimezone(timezone.utc).isoformat()`, so the wire value is always UTC with the `+00:00` suffix, never `Z` and never naive (comment point 3).
- Service layer: none, by planned deviation from `coding_standards.md` Section 2.2 (see Re-Plan Feedback, point 4). The PR description must list this deviation.
- Repository layer: none (no persistence).
- Migrations: none.
- `backend/app/main.py`: add `from app.routers.server_time import router as server_time_router` between the `notes_router` and `version_router` imports; append `app.include_router(server_time_router)` after `app.include_router(health_router)`; append to the module docstring a clause saying FEAT-1 registers the server time router. Nothing else in the file changes (no CORS change: `allow_methods` already includes GET).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, `application/json`:

```json
{"now": "2026-12-07T10:38:55.123456+00:00", "timezone": "UTC"}
```

  `now` is ISO 8601, always in UTC, always with the explicit `+00:00` offset; microseconds are included when non-zero (standard `isoformat()` behaviour). `timezone` is always the literal `UTC`. Any other method on `/api/time` returns 405 (FastAPI default).

## Technology Selection
- Clock read (`now`): chose the stdlib `datetime.now(timezone.utc)` over any time library, because the standard library covers an aware UTC timestamp completely.
- ISO 8601 with `+00:00` serialisation: chose the stdlib `datetime.isoformat()` inside a Pydantic `field_serializer` (installed dependency, via FastAPI) over Pydantic's default datetime serialisation, because the default emits `Z` and the pinned choice is `+00:00`.
- Naive-datetime guard: chose Pydantic's `AwareDatetime` type (installed dependency) over a hand-written validator, because it already rejects naive values.
- `ServerTimeResponse` schema module and `server_time` router module: no stdlib call, native platform feature or installed dependency replaces them; they are the thin FastAPI router and Pydantic model the acceptance criteria require, built here.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic model (`now: AwareDatetime` with `+00:00` field_serializer, `timezone: Literal["UTC"]`)
- [B] backend/app/routers/server_time.py: `APIRouter(prefix="/api")` with `GET /time` handler reading the UTC clock per request
- [B] backend/tests/unit/test_server_time_schema_unit.py: unit tests for the schema (offset suffix, UTC conversion, naive rejection, timezone literal, shape)
- [B] backend/tests/unit/test_server_time_router_unit.py: unit tests for the handler (clock read per call, aware UTC value, declared response_model)
- [B] backend/tests/integration/test_server_time_integration.py: integration tests through the HTTP cycle (200 and shape, offset, freshness a second apart, 405)
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/FEAT-1/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` (alphabetical import between notes and version, registration appended last), docstring clause for FEAT-1
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`, matching the existing per-route registration tests

No dependency changes, so no lockfile entry. `README.md` and `docs/DEVELOPMENT.md` need no edit: neither lists individual endpoints, and this feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the schema's serialisation and validation (`+00:00` suffix and not `Z`, a non-UTC aware datetime converted to UTC, a naive datetime rejected with `ValidationError`, `timezone` literal `UTC`, dumped shape has exactly the keys `now` and `timezone`); the router handler called directly (reads the clock on every call, verified by monkeypatching the router module's `datetime` with a fake whose `now()` returns successive values; returns an aware UTC value; the `/api/time` route declares `ServerTimeResponse` as its response_model); the app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: the real HTTP request/response cycle via the session `client` fixture in `backend/tests/conftest.py` (no database needed): 200 with exactly `{"now", "timezone"}` and `timezone == "UTC"`; `now` ends with `+00:00` and parses to an offset of zero; two requests separated by `time.sleep(1.0)` return values whose parsed difference is at least one second (the criterion's own wording, so the one-second wait is deliberate); POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion requires navigation or interaction through the UI; the endpoint has no frontend consumer (`testing_standards.md` Section 6, fourth question, asked per criterion below).
  - Directory: e2e/tests/
  - File: none for this feature
- UAT scenarios: one scenario per criterion plus one edge case (POST is rejected with 405), verified against the HTTP response.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone` | Verifying it needs no navigation or interaction: it is a router response, checked through the real HTTP cycle |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Integration + Unit | `test_get_time_now_differs_between_calls_a_second_apart`, `test_get_time_now_has_explicit_utc_offset`, `test_get_server_time_reads_clock_on_every_call`, `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_server_time_response_rejects_naive_datetime` | Verifying it needs no navigation or interaction: freshness and offset are router and schema behaviour |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_time_route_declares_server_time_response_model`, `test_server_time_response_dumps_exactly_now_and_timezone` | Verifying it needs no navigation or interaction: it is a structural property of the route declaration and schema |
| 4 | Unit and integration tests cover shape, offset and per-request freshness | Unit + Integration | `test_server_time_response_dumps_exactly_now_and_timezone`, `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_server_time_reads_clock_on_every_call`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_has_explicit_utc_offset`, `test_get_time_now_differs_between_calls_a_second_apart` | Verifying it needs no navigation or interaction: it is a criterion about the test suite itself, met by the unit and integration tests named here |

Further tests the builder writes with these exact names (edge and error cases, not mapped to a single criterion): `test_server_time_response_converts_non_utc_aware_datetime_to_utc`, `test_server_time_response_timezone_is_utc`, `test_get_server_time_returns_aware_utc_datetime`, `test_post_time_returns_405_method_not_allowed`, `test_create_app_registers_server_time_route`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `now` and `timezone: "UTC"` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/time, Then the status is 200 and the body has exactly `now` and `timezone` with `timezone` = `UTC` |
| 2 | per-request, UTC, explicit offset, never naive | covered at Integration + Unit, see Criterion coverage | Given the backend is running, When a client sends GET /api/time twice a second apart, Then both `now` values end with `+00:00` and the second is at least one second later |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend is running, When a client reads the OpenAPI document, Then GET /api/time's 200 response references the `ServerTimeResponse` schema |
| 4 | tests cover shape, offset, freshness | covered at Unit + Integration, see Criterion coverage | Given the backend test suite, When the FEAT-1 unit and integration test files run, Then the run passes |

## Manual verification plan
<!-- No criterion is verifiable through the UI: no frontend consumes GET /api/time. The observable check is the HTTP response, read with curl against the compose stack's backend on host port 8010 (docker-compose.yml). -->
Common prerequisites: Docker running; repository on branch `feature/FEAT-1-server-time-endpoint`; from the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running; host port 8010 is free of any other process; a terminal with `curl`.

### Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`
Prerequisites: the common prerequisites above.
1. In a terminal, run `curl -i http://localhost:8010/api/time` → the first line reads `HTTP/1.1 200 OK` and a `content-type: application/json` header is present.
2. Read the response body → it is a JSON object with exactly two keys, `now` and `timezone`, for example `{"now":"2026-12-07T10:38:55.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC`.

### Criterion 2: `now` is computed per request, serialised in UTC with an explicit offset, never naive
Prerequisites: the common prerequisites above; note the current UTC time with `date -u`.
1. Run `curl -s http://localhost:8010/api/time` → the `now` value ends with `+00:00` (not `Z`, and not without an offset), and its date and hour match the `date -u` output, not your local time zone.
2. Run `curl -s http://localhost:8010/api/time; sleep 1; curl -s http://localhost:8010/api/time` → two bodies print; the second `now` is at least one second later than the first, and both end with `+00:00`.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the common prerequisites above.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` → the 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone` (string, `UTC`).
2. Open `backend/app/schemas/server_time.py` in the editor → it defines `class ServerTimeResponse(BaseModel)`; open `backend/app/routers/server_time.py` → the route declares `response_model=ServerTimeResponse` and returns a `ServerTimeResponse(...)`, not a dict literal.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: `uv` installed on the host and backend dependencies synced (`uv sync --directory backend`); no database needed for these files.
1. From the repository root, run `uv run --directory backend pytest -q tests/unit/test_server_time_schema_unit.py tests/unit/test_server_time_router_unit.py tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Open those three files → the shape test (`test_server_time_response_dumps_exactly_now_and_timezone`, `test_get_time_returns_200_with_now_and_utc_timezone`), the offset tests (`test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_time_now_has_explicit_utc_offset`) and the freshness tests (`test_get_server_time_reads_clock_on_every_call`, `test_get_time_now_differs_between_calls_a_second_apart`) are all present.
