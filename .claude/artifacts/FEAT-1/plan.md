# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> Notes (from the item): Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.
>
> (The item's "How the measured run uses this item" block is operator instruction, explicitly not part of the feature, and is not planned.)

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py, the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at `60c125d6` (this branch's base, HEAD equals `origin/main`). The premise is half-true. `73e544c8` is in main's history and did add `from app.routers.echo import router as echo_router` plus `app.include_router(echo_router)` after the health registration. But later sandbox-reset commits on main removed it again (the most recent deletion of `backend/app/routers/echo.py` on main is `9dcba19b`), so `git diff 73e544c8 origin/main` shows the echo import, the echo registration, `backend/app/routers/echo.py`, `backend/app/schemas/echo.py` and the echo route test in `test_main_unit.py` all gone, the docstring's TEST-06 mention reverted, and an `import os` line now at the top of `main.py`. What main holds now: `create_app()` registers exactly `version_router`, `notes_router`, `health_router`, in that order, after the CORS middleware. Insertion point for this plan: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` router imports (alphabetical, matching the existing block), and `app.include_router(server_time_router)` goes directly after `app.include_router(health_router)`, as the last registration before `return app`. The module docstring gains "and FEAT-1 the server time router". No echo line exists to place it relative to.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, because the echo endpoint is the whole scope of a separate work item, TEST-06 (its own feature-map row, branch `feature/TEST-06-echo-endpoint`, and the parent of TEST-11 and BUG-05, which specify its whitespace behaviour in contradictory ways). Building it inside FEAT-1 would put an endpoint no FEAT-1 criterion asks for into this PR (`user_story_alignment.md` Section 3), give TEST-11 and BUG-05 a parent whose behaviour was decided by the wrong item, and leave TEST-06's own status unchanged while its code shipped elsewhere. The comment does not contradict the FEAT-1 description; it adds scope to it, so the "comment overrides description" rule does not apply. Saving one `main.py` edit does not justify it: the registration is one import and one `include_router` line per router. If the stakeholder wants echo back on main, the route is to re-plan or rebuild TEST-06; that is the main session's or the operator's call, not this plan's.
- Comment (tracker), point 3: "Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. Reason: the criterion says "explicit offset", and `+00:00` is a numeric UTC offset while `Z` is a zone designator. `+00:00` is also what Python's `datetime.isoformat()` produces for an aware UTC value. Pydantic 2.13.4 (the locked version) serialises an aware UTC datetime as `...Z` by default, so the schema carries an explicit `@field_serializer("now")` that emits `value.astimezone(UTC).isoformat(timespec="microseconds")`, with the choice stated in the schema's docstring and the field's `description`. Tests assert the exact suffix: `test_server_time_response_serializes_now_with_plus_zero_offset` (unit) and `test_get_time_now_ends_with_plus_zero_offset` (integration). Assumption added alongside: `timespec="microseconds"` is fixed so the string has one stable shape (`YYYY-MM-DDTHH:MM:SS.ffffff+00:00`) whatever the clock's microsecond value; the default `isoformat()` drops the fraction when it is zero, which would make the shape vary between requests.
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06 ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no `backend/app/services/` module is planned. **Planned deviation from `coding_standards.md` Section 2.2:** that section puts business logic in a Service layer and keeps it out of the Router. This endpoint has no business logic, no persistence and no transaction: it reads the system clock and wraps the value in a schema. So the clock read lives in the router module as a module-level helper `_utc_now()`, and the router has no Service or Repository behind it. The helper exists for testability (the per-request freshness test patches it), not as a layer. This is recorded here and in `## Backend Plan`; the main session should log it through `hooks/lib/decision-record.sh` as an architecture decision so the PR body's `## Decisions` block links it (the planner writes only under `.claude/artifacts/`).
- Merged since the last plan: n/a (fresh plan, branched from current main at `60c125d6`; no earlier plan of FEAT-1 exists on this branch).

## Plan Overview
Backend only. One new router `backend/app/routers/server_time.py` exposing `GET /api/time`, one new response schema `backend/app/schemas/server_time.py` (`ServerTimeResponse`), registered in `backend/app/main.py` after the health router. No service, repository, model, migration, dependency or frontend change. Tests: unit tests for the schema (shape, exact `+00:00` suffix, UTC conversion, naive rejection) and for the app factory's registration; integration tests over the real HTTP cycle (200 and body shape, suffix, real current time, per-request freshness, 405 on POST). No E2E spec: no criterion involves a UI.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns `ServerTimeResponse` with status 200. Router built as `APIRouter(prefix="/api", tags=["time"])` with `@router.get("/time", response_model=ServerTimeResponse)`, the same shape as `backend/app/routers/version.py`.
- Clock read: a module-level function `_utc_now() -> datetime` in `backend/app/routers/server_time.py` returning `datetime.now(UTC)` (`from datetime import UTC, datetime`). The route handler calls `_utc_now()` by its module-global name on every request, so nothing is computed at import time and the freshness test can monkeypatch `app.routers.server_time._utc_now`. Never pass it as a default argument or a `Depends` cached value.
- Schema: `backend/app/schemas/server_time.py`:
  - `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (Pydantic type that rejects a naive datetime at construction, which enforces "never naive") and `timezone: Literal["UTC"] = "UTC"`.
  - `@field_serializer("now")` returning `value.astimezone(UTC).isoformat(timespec="microseconds")`, so the JSON value always ends in `+00:00` and never in `Z`.
  - Import `UTC` from `datetime` (Python 3.11+), not `timezone`, so the serializer never reads a name that the `timezone` field shadows in the class body.
  - Docstring states the pinned choice: "`now` is serialised in UTC with the explicit numeric offset `+00:00`, never `Z` and never naive."
- Service layer: none. Planned deviation from `coding_standards.md` Section 2.2, reasoned in `## Re-Plan Feedback` point 4: a clock read is neither business logic nor a transactional boundary.
- Repository layer: none, no data access.
- Migrations: none.
- Registration in `backend/app/main.py`: add the import between the notes and version router imports, add `app.include_router(server_time_router)` after `app.include_router(health_router)`, and extend the module docstring's list of registered routers with FEAT-1. Nothing else in the file changes.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, `application/json`. Example:

```json
{"now": "2026-12-04T15:58:52.123456+00:00", "timezone": "UTC"}
```

  `now` is always `YYYY-MM-DDTHH:MM:SS.ffffff+00:00` (six fractional digits, numeric offset `+00:00`). `timezone` is always the literal `"UTC"`.
- Other methods on `/api/time` (e.g. POST): 405, FastAPI's default.

## Technology Selection
- Current UTC time: chose the standard library's `datetime.now(UTC)` over any time library, because the stdlib covers it exactly.
- ISO 8601 serialisation with `+00:00`: chose the stdlib `datetime.isoformat()` inside a Pydantic `field_serializer` (installed dependency) over Pydantic's default datetime serialisation, because the default emits `Z` and point 3 pins `+00:00`.
- Naive-datetime guard: chose Pydantic's installed `AwareDatetime` type over a hand-written validator.
- Router and schema modules: no stdlib call, native platform feature or installed dependency replaces a route definition; both are built here on the installed FastAPI and Pydantic.
- No new dependency.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` with `now: AwareDatetime`, `timezone: Literal["UTC"]`, and the `+00:00` field serializer.
- [B] backend/app/routers/server_time.py: `GET /api/time` router and the `_utc_now()` clock helper.
- [B] backend/tests/unit/test_server_time_schema_unit.py: schema unit tests (shape, exact suffix, UTC conversion, naive rejection, timezone literal).
- [B] backend/tests/integration/test_server_time_integration.py: HTTP-cycle tests (200 and shape, suffix, real current time, per-request freshness, 405).
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/FEAT-1/uat_script.md: the artifact copy of the manual UAT script.

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` after the health router; docstring names FEAT-1.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route`.

No dependency changes, so no lockfile entry. No change to project structure, run configuration, dependencies or test infrastructure, so neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit.

## Testing Strategy
- Unit tests: `ServerTimeResponse` serialisation and validation (the schema is the only logic this feature adds), and the app factory registering `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, here `test_server_time_schema_unit.py`; the factory test is added to the existing `test_main_unit.py`.
  - Cases: happy path (UTC value serialises with `+00:00`), edge case (a `+02:00` aware value is converted to UTC, hour shifted), error case (a naive datetime raises `ValidationError`), and `timezone` accepts only `"UTC"`.
- Integration tests: the router through the full HTTP cycle with the session-scoped `client` fixture from `backend/tests/conftest.py`. No database is needed; the app starts without `DATABASE_URL` (existing lifespan behaviour), so these tests never skip for a missing database.
  - Directory: backend/tests/integration/
  - Per-request freshness is asserted deterministically: monkeypatch `app.routers.server_time._utc_now` to return `2026-01-01T00:00:00+00:00` then `2026-01-01T00:00:01+00:00`, call the endpoint twice, assert the two `now` values are those two instants, one second apart. This is the criterion's "two calls a second apart differ" without a sleep, and it fails if the value were computed once at import. A separate real-clock test asserts `now` parses and lies within 5 seconds of the test's own `datetime.now(UTC)`.
  - Error case: POST `/api/time` returns 405 (the endpoint takes no input, so no 422 path exists).
- E2E tests: not warranted. E2E is ENABLED in CLAUDE.md, but no acceptance criterion involves navigation or interaction through a UI (`testing_standards.md` Section 6, asked per criterion), and this feature adds no frontend.
  - Directory: e2e/tests/
  - File: none for this feature.
- UAT scenarios: one Gherkin scenario per criterion plus an edge case (POST returns 405), validated for well-formedness by CI.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone: "UTC"` | Integration | `test_get_time_returns_200_with_now_and_timezone_utc`, `test_create_app_registers_time_route` | No UI exists; verifying it needs no navigation or interaction, it is a router response checked over the real HTTP cycle |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Integration and Unit | `test_get_time_computes_now_per_request`, `test_get_time_now_is_current_utc_time`, `test_get_time_now_ends_with_plus_zero_offset`, `test_server_time_response_serializes_now_with_plus_zero_offset`, `test_server_time_response_converts_non_utc_aware_value_to_utc`, `test_server_time_response_rejects_naive_datetime` | No UI; freshness is a per-request router behaviour and the offset and naive rules are schema rules |
| 3 | Response defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_server_time_response_timezone_is_utc_literal`, `test_server_time_response_serializes_now_with_plus_zero_offset` | No UI; it is a structural property of the schema module, exercised directly |
| 4 | Unit and integration tests cover shape, offset and freshness | Unit and Integration | `test_get_time_returns_200_with_now_and_timezone_utc`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_computes_now_per_request`, `test_server_time_response_serializes_now_with_plus_zero_offset` | The criterion is about the unit and integration tiers themselves |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `now` and `timezone: "UTC"` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/time, Then the status is 200 and the body has exactly the keys now and timezone, with timezone "UTC" |
| 2 | `now` per request, UTC, explicit offset | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When a client sends GET /api/time twice about a second apart, Then the two now values differ and both end in +00:00 |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend source, When a reviewer opens backend/app/schemas/server_time.py, Then ServerTimeResponse defines now and timezone and the router returns it |
| 4 | Tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the backend test suite, When the FEAT-1 test files run, Then the run passes |

## Manual verification plan
This feature has no UI; every criterion is verified against the running API or the source, with the observable check named per step.

### Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`
Prerequisites: the stack is up (`docker compose up -d` from the repo root), backend published on host port 8010.
1. Run `curl -i http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present.
2. Read the body of the same response → it is one JSON object with exactly two keys, `now` (a string such as `2026-12-04T15:58:52.123456+00:00`) and `timezone` with the value `"UTC"`.
3. Open `http://localhost:8010/docs` in a browser → the `time` tag lists `GET /api/time` with response schema `ServerTimeResponse`.

### Criterion 2: `now` computed per request, UTC with explicit offset, never naive
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8010/api/time`, wait about one second, run it again → the two `now` values differ, and the second is about one second later than the first.
2. Look at the end of each `now` value → each ends in exactly `+00:00`, never `Z`, and never with no offset at all.
3. Compare the time part with the current UTC time on your machine (`date -u`) → they agree to within a few seconds, so the value is UTC and not local time.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the branch checked out.
1. Open `backend/app/schemas/server_time.py` → it defines `class ServerTimeResponse(BaseModel)` with fields `now` and `timezone`, and its docstring states the `+00:00` choice.
2. Open `backend/app/routers/server_time.py` → the route declares `response_model=ServerTimeResponse` and returns a `ServerTimeResponse(...)`, with no dict literal built for the body.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: a database for the integration tier is optional here (these tests need none); `uv` installed.
1. Run `uv run --directory backend pytest -q tests/unit/test_server_time_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_server_time_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read the test names in `tests/integration/test_server_time_integration.py` → `test_get_time_returns_200_with_now_and_timezone_utc` (shape), `test_get_time_now_ends_with_plus_zero_offset` (offset) and `test_get_time_computes_now_per_request` (freshness) are all present.

## Scope changes

- 2026-12-04 Removed the unused `import os` line from backend/app/main.py, which the Backend Plan said would otherwise not change. Reason: nothing in main.py uses `os` (a leftover of the sandbox reset that removed TEST-06's echo router), and the commit gate's ruff F401 check on changed files refuses a commit that keeps it; the removal changes no behaviour.
