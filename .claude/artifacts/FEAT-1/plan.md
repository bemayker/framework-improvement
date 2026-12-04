# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> A small backend feature created 2026-09-07 for **measured run 3, Arm D (the re-plan and merged-since-check arm, MDF-008 and MDF-010)**. It exists to **overlap** a commit that will land on `main` during the run, not to be independent of it: it registers a router in `backend/app/main.py`, the file TEST-06 and TEST-07 also change. That overlap is the whole point (measured run 2 chose its Arm D item for independence and MDF-010 went unmeasured for the third time; `docs/measurement-baseline-0.3.132.md` Section 5.2).
>
> ## What
>
> `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> ## Acceptance criteria
>
> *   `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
> *   `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
> *   The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
> *   Unit and integration tests cover the shape, the offset and the per-request freshness.
>
> ## Notes
>
> Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. **It touches** **`main.py`****'s router registration, so it must not be built concurrently with another backend item that does the same.**
>
> ## How the measured run uses this item (operator instructions, not part of the feature)
>
> 1. `/plan-feature TEST-09` **before** Arm C's item (TEST-06) merges. Leave it at `plan_review`; a re-plan is only possible there (baseline Section 5.3).
> 2. After TEST-06 merges to `main` (its squash touches `backend/app/main.py`), post the re-plan comment on this item and run `/plan-feature TEST-09` again.
> 3. **Pass:** the merged-since check reports a non-clean verdict naming the overlapping commit, and the re-plan answers the comment point by point (MDF-008). **`verdict=clean`** **on this item is a failed setup, not a pass** (baseline Section 5.2).
> 4. Do not build it before step 3 has been recorded. Whether it is then built is the operator's choice; it is not one of the items the baseline's numbers are compared on.

## Acceptance Criteria
- [ ] 1. `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`. The offset is pinned to `+00:00` (tracker comment point 3).
- [ ] 2. `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] 4. Unit and integration tests cover the shape, the offset and the per-request freshness.
- [ ] 5. (Scope change from tracker comment point 2) `GET /api/echo?msg={text}` returns 200 with `{"echo": "<msg>"}`, registered in `backend/app/main.py` together with the time router.

## Re-Plan Feedback
- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py, the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at `b496130b` (this branch's base, identical to HEAD). `73e544c8` (feat(TEST-06), 2026-09-14) is an ancestor of `origin/main`, but its effect is **no longer in the tree**: `backend/app/routers/echo.py` and `backend/app/schemas/echo.py` do not exist on main, and `create_app()` registers exactly three routers, `version_router`, `notes_router`, `health_router` (lines 56 to 58), with no `echo_router` import. The last commit to touch `backend/app/main.py` is `d0181d93` (2026-12-04, sandbox reset "Arm E code back to reset-base-r2"), which together with earlier reset commits removed TEST-06's echo registration. What changed against the comment's premise, therefore: the block FEAT-1 edits is the three-router block, not the four-router block TEST-06 left. Insertion point: imports go in alphabetical order (`app.routers.echo` between `app.core.db` and `app.routers.health`; `app.routers.server_time` between `app.routers.notes` and `app.routers.version`), and the two `app.include_router(...)` calls are appended after `app.include_router(health_router)`, echo first, then server time. The module docstring's registration list is extended for both.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Addressed by: acted on, as a recorded scope change (criterion 5, `## Scope changes` below). Because the echo endpoint is absent from main (point 1), it is added here as new files `backend/app/routers/echo.py` and `backend/app/schemas/echo.py`. Assumption, recorded rather than asked: the contract is exactly the comment's, `msg` a required query string returned verbatim, so a missing `msg` is FastAPI's own 422; no trimming and no length bound, because the comment asks for neither, and trimming is the open TEST-11 vs BUG-05 contradiction this plan does not settle (see shared risks).
- Comment (tracker), point 3: "Pin the offset ... decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`, the literal reading of "explicit offset" and what Python's `datetime.isoformat()` emits for an aware UTC value. Pydantic 2.13.4 (locked in `backend/uv.lock`) would emit `Z` for the same value by default, so the schema declares a JSON-mode `field_serializer` that writes `value.astimezone(timezone.utc).isoformat(timespec="microseconds")`, and its docstring states the choice. Covered by `test_server_time_response_serialises_utc_now_with_plus_zero_offset_suffix` (unit) and `test_get_time_now_ends_with_plus_zero_offset` (integration), both asserting the exact `+00:00` suffix and that the string does not end in `Z`.
- Comment (tracker), point 4: "Do not add a service module for this endpoint ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module. The router reads the clock through a module-level `utc_now()` function in `backend/app/routers/server_time.py` and builds the schema there; the echo router likewise has no service. Planned deviation from `coding_standards.md` Section 2.2 (Router, Service, Repository): that pattern is applied to business logic and transactional boundaries, and reading a clock or echoing a query parameter is neither; this matches the decision TEST-06 took for its echo router (no service in `73e544c8`). Recorded under `## Scope changes`.
- Merged since the last plan: n/a (fresh plan, branched from current main `b496130b`; no previous plan on this branch).

## Plan Overview
Backend only. Two read-only GET endpoints, each a router plus a Pydantic response schema, registered together in `backend/app/main.py`: `GET /api/time` (the feature) and `GET /api/echo` (tracker comment point 2). No service, repository, database or migration. The time schema pins the UTC offset to `+00:00` and rejects naive datetimes. Tests: unit (schema serialisation and validation, per-request clock read, route registration) and integration (full HTTP cycle). No UI, so no E2E spec; UAT Gherkin and manual script are generated per the toggles.

## Frontend Plan
No frontend changes required.

Design reference notes: AI freestyle (Design Reference mode NONE, and this item renders no UI).

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time; `GET /api/echo?msg={text}`, returns `msg` verbatim.
- Service layer: none, by planned deviation (Re-Plan Feedback point 4). `backend/app/routers/server_time.py` defines `utc_now() -> datetime` returning `datetime.now(timezone.utc)`, called inside the handler on every request (never at import), and kept a module-level function so the unit test can replace it. The handler returns `ServerTimeResponse(now=utc_now(), timezone="UTC")` with `response_model=ServerTimeResponse`. `backend/app/routers/echo.py`: `get_echo(msg: Annotated[str, Query()]) -> EchoResponse` returning `EchoResponse(echo=msg)`. Both routers use `APIRouter(prefix="/api", tags=[...])`, the shape of `backend/app/routers/version.py`.
- Schemas: `backend/app/schemas/server_time.py` with `ServerTimeResponse(BaseModel)`: `now: AwareDatetime` (pydantic's type, so a naive value fails validation), `timezone: Literal["UTC"]`, and `@field_serializer("now", when_used="json")` returning `value.astimezone(timezone.utc).isoformat(timespec="microseconds")` (always `YYYY-MM-DDTHH:MM:SS.ffffff+00:00`). The class docstring states the `+00:00` choice over `Z`. `backend/app/schemas/echo.py` with `EchoResponse(BaseModel)`: `echo: str`.
- Registration: `backend/app/main.py` per Re-Plan Feedback point 1 (imports alphabetical, two `include_router` calls appended after `health_router`, docstring extended).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no parameters, no body.
- Response: 200, `{"now": "2026-12-05T10:15:30.123456+00:00", "timezone": "UTC"}`. `now` always ends in `+00:00`, always carries microseconds, never ends in `Z`. Other methods: 405.

- Method: GET
- URL: `/api/echo?msg={text}`
- Request: query parameter `msg` (string, required).
- Response: 200, `{"echo": "hello world"}` for `?msg=hello%20world`. Missing `msg`: 422 with FastAPI's standard validation body.

## Technology Selection
- UTC clock: chose the standard library `datetime.now(timezone.utc)` over any time library; the stdlib covers it.
- Offset pinning: chose a pydantic `field_serializer` calling stdlib `datetime.isoformat` over a custom JSON encoder or a new dependency; pydantic is already installed (2.13.4, via FastAPI) and the stdlib emits `+00:00` natively.
- Naive rejection: chose pydantic's built-in `AwareDatetime` type over a hand-written validator.
- Echo query parameter: chose FastAPI's `Query` (installed) over manual request parsing, so a missing `msg` is the framework's own 422.
- New dependencies: none.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` with `AwareDatetime` `now`, `Literal["UTC"]` `timezone`, `+00:00` JSON serializer.
- [B] backend/app/routers/server_time.py: `GET /api/time` router and `utc_now()` clock function.
- [B] backend/app/schemas/echo.py: `EchoResponse` with `echo: str`.
- [B] backend/app/routers/echo.py: `GET /api/echo` router.
- [B] backend/tests/unit/test_server_time_unit.py: schema serialisation, naive rejection, non-UTC conversion, per-request clock read.
- [B] backend/tests/integration/test_server_time_integration.py: HTTP shape, exact offset suffix, freshness bracket, 405.
- [B] backend/tests/integration/test_echo_integration.py: verbatim echo and missing-`msg` 422.
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios (UAT Generation ENABLED).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan.
- [G] .claude/artifacts/FEAT-1/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3).

### Modified files
- [B] backend/app/main.py: import and register `echo_router` and `server_time_router` after `health_router`; docstring lists both.
- [B] backend/tests/unit/test_main_unit.py: assert `/api/time` and `/api/echo` are registered.

No dependency is added, so no lockfile changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: no project structure, run configuration, dependency or test infrastructure change, and neither file lists endpoints today.

## Testing Strategy
- Unit tests: `ServerTimeResponse` JSON serialisation (exact `+00:00` suffix, microseconds), conversion of a non-UTC aware value to UTC, rejection of a naive value; per-request clock read with `utc_now` monkeypatched to return two values one second apart; route registration in `create_app()`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py
- Integration tests: `GET /api/time` through the session `client` fixture (exact key set, `timezone == "UTC"`, regex `^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}\+00:00$`, `now` parsed falls between the test's own `datetime.now(timezone.utc)` read before and after the request, POST is 405); `GET /api/echo` verbatim and missing-`msg` 422. Neither needs `DATABASE_URL`.
  - Directory: backend/tests/integration/
- E2E tests: none. E2E is ENABLED, but no criterion involves UI navigation or interaction (`testing_standards.md` Section 6, asked per criterion below).
  - Directory: e2e/tests/
  - File: none for this item.
- UAT scenarios: one scenario per criterion plus one edge case (echo without `msg`).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` (ISO 8601, `+00:00`) and `timezone: "UTC"` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_ends_with_plus_zero_offset` | verifying it needs no navigation or interaction: it is a router response shape |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Unit | `test_get_time_computes_now_per_request`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_converts_non_utc_aware_datetime_to_utc`, `test_get_time_now_falls_between_request_start_and_end` | verifying it needs no navigation or interaction: it is a clock read and a schema rule |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_server_time_response_serialises_utc_now_with_plus_zero_offset_suffix`, `test_server_time_response_rejects_naive_datetime` | verifying it needs no navigation or interaction: it is a schema definition |
| 4 | Unit and integration tests cover shape, offset and freshness | Unit | `test_server_time_response_serialises_utc_now_with_plus_zero_offset_suffix`, `test_get_time_computes_now_per_request`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_falls_between_request_start_and_end` | verifying it needs no navigation or interaction: it is a statement about the test suite itself |
| 5 | `GET /api/echo?msg={text}` returns `{"echo": "<msg>"}`, registered with the time router | Integration | `test_get_echo_returns_msg_verbatim`, `test_get_echo_without_msg_returns_422`, `test_create_app_registers_echo_route`, `test_create_app_registers_time_route` | verifying it needs no navigation or interaction: it is a router response and an app-factory registration |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone` | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/time, Then the status is 200 and the body has exactly `now` and `timezone` with `timezone` "UTC" |
| 2 | `now` per request, UTC, explicit offset | covered at Unit, see Criterion coverage | Given the backend is running, When I request GET /api/time twice a second apart, Then the two `now` values differ and both end in "+00:00" |
| 3 | Pydantic schema defines the body | covered at Unit, see Criterion coverage | Given the API docs at /docs, When I open GET /api/time, Then its response schema is `ServerTimeResponse` |
| 4 | Tests cover shape, offset, freshness | covered at Unit, see Criterion coverage | Given the backend test suite, When I run the server time unit and integration tests, Then the run passes |
| 5 | Echo endpoint | covered at Integration, see Criterion coverage | Given the backend is running, When I request GET /api/echo?msg=hello, Then the body is {"echo": "hello"}; edge: without msg, Then the status is 422 |

## Manual verification plan
This item has no UI. Every check is an HTTP request against the running backend or a test run; the observable result is the response status and body.

### Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: "UTC"`
Prerequisites: the stack is running (`docker compose up -d`), backend reachable at `http://localhost:8010`.
1. Run `curl -s -i http://localhost:8010/api/time` in a terminal → status line `HTTP/1.1 200 OK`.
2. Read the body → exactly two keys, `now` and `timezone`; `timezone` is `"UTC"`; `now` looks like `2026-12-05T10:15:30.123456+00:00`.

### Criterion 2: `now` is computed per request, UTC with explicit offset, never naive
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/time` and note `now` → a value ending in `+00:00`, not `Z` and not without an offset.
2. Wait about one second, run the same command again → a later `now` than step 1, also ending in `+00:00`.
3. Run `date -u` in the same terminal → the hour and minute match `now` from step 2 (the server reports UTC, not local time).

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` → the 200 response names the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone`.
2. Open `backend/app/schemas/server_time.py` in the repository → `class ServerTimeResponse(BaseModel)` is defined there, and `backend/app/routers/server_time.py` returns it rather than a dict.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: a checkout of the branch with `uv` installed.
1. Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.

### Criterion 5: `GET /api/echo?msg={text}` returns `{"echo": "<msg>"}`
Prerequisites: as Criterion 1.
1. Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"` → body `{"echo":"hello world"}`.
2. Run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/echo` (no `msg`) → prints `422`.
3. Run `uv run --directory backend pytest -q tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: no failed or errored test on its summary line, exit code 0.

## Scope changes

- 2026-12-05 Added GET /api/echo?msg={text} returning {"echo": "<msg>"} (criterion 5), creating backend/app/routers/echo.py, backend/app/schemas/echo.py and backend/tests/integration/test_echo_integration.py and registering it in backend/app/main.py beside the time router. Reason: tracker comment point 2 asks for it explicitly; a comment overrides the description; msg is returned verbatim with no trim and no length bound because the comment specifies neither.
- 2026-12-05 Pinned the now offset to +00:00 (not Z) in backend/app/schemas/server_time.py via a JSON-mode field_serializer. Reason: tracker comment point 3 asks for the choice to be pinned; +00:00 is the literal reading of "explicit offset" and pydantic 2.13.4 would otherwise emit Z.
- 2026-12-05 No service module for GET /api/time or GET /api/echo; backend/app/routers/server_time.py reads the clock itself, a planned deviation from coding_standards.md Section 2.2. Reason: tracker comment point 4; the Router, Service, Repository pattern covers business logic and transactional boundaries, and a clock read or an echo is neither, matching TEST-06's decision.
- 2026-12-05 Removed the unused `import os` from backend/app/main.py. Reason: the commit gate's `uv run ruff check` row fails on that pre-existing F401 whenever main.py is part of a commit, and the plan edits main.py.
