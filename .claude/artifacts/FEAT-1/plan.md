# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> A small backend feature created 2026-09-07 for measured run 3, Arm D (the re-plan and merged-since-check arm, MDF-008 and MDF-010). It exists to overlap a commit that will land on `main` during the run, not to be independent of it: it registers a router in `backend/app/main.py`, the file TEST-06 and TEST-07 also change.
>
> **What:** `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> **Acceptance criteria:** see below.
>
> **Notes:** Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.
>
> (The description's "How the measured run uses this item" block is operator instructions, explicitly not part of the feature, and is not planned here.)

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
- Comment (tracker, 2026-09-14, point 1): "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py ... Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: verified against this branch (cut from `origin/main` at 23f48033). 73e544c8 exists and is an ancestor of HEAD; it changed `backend/app/main.py` by 6 lines (echo import and registration). Those echo lines are no longer on main: `git log -S echo_router -- backend/app/main.py` shows 9dcba19b (a sandbox reset) as the last commit to change them, and `backend/app/routers/echo.py` does not exist. The last commit to touch `main.py` is now 2ffed2b1 (a measurement reset that removed a BUG-01 `server_time_router` import and registration, and the files `routers/server_time.py`, `schemas/server_time.py`, `services/time_service.py` and their tests); after it, `main.py` is byte-identical to 2273b2b7. So what changed since TEST-06 merged: echo is gone, and a later server-time router was added and removed again. Main now imports and registers exactly `version_router`, `notes_router`, `health_router`, in that order in `create_app()`. Insertion point: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (alphabetical, as the existing block is), and `app.include_router(server_time_router)` goes after `app.include_router(health_router)`, before `return app`.
- Comment (tracker, 2026-09-14, point 2): "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, flagged for the plan PR reviewer. Reasons: (a) no FEAT-1 acceptance criterion asks for it, and `user_story_alignment.md` Section 3 forbids adding unrequested endpoints; (b) the echo endpoint is TEST-06's own item (map row `TEST-06 Echo endpoint`), and two further items depend on it, TEST-11 and BUG-05, whose map rows record that they specify opposite whitespace behaviour (trim vs keep) still to be resolved. Building echo inside FEAT-1 would give it a second owner and silently pick an answer to that unresolved contradiction; (c) the comment adds a feature rather than correcting the description, so the "comment overrides the description" rule does not convert it into a FEAT-1 criterion. If the reviewer wants it anyway, the right move is to restore it under TEST-06 (or amend FEAT-1's criteria in the tracker and re-plan), not to fold it in here.
- Comment (tracker, 2026-09-14, point 3): "Pin [the offset] now ... decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: the offset is pinned to `+00:00`. Reason: the criterion says "explicit offset", and `+00:00` is a numeric offset, while `Z` is a zone designator; it is also what Python's `datetime.isoformat()` emits for UTC. Pydantic v2's default JSON serialisation of a UTC datetime emits `Z`, so the choice is enforced by a `field_serializer` on `now` in `ServerTimeResponse`, which converts to UTC and calls `isoformat()`; the schema's docstring states the choice. Covered by `test_server_time_response_serializes_now_with_plus_zero_offset` (unit) and `test_get_time_now_ends_with_plus_zero_offset` (integration), both asserting the exact `+00:00` suffix.
- Comment (tracker, 2026-09-14, point 4): "Do not add a service module for this endpoint ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module. Planned deviation from the Router, Service, Repository layering in `coding_standards.md` Section 2.2: that section's own condition is "a backend with data persistence", and reading the clock touches no persistence, no transaction and no business rule, so a service would wrap one stdlib call. The router calls `datetime.now(timezone.utc)` and hands the value to the schema; serialisation lives in the schema, not the router. The comment's claim that TEST-06 took the same decision was not verified (this dispatch does not read another item's plan); the decision stands on the reasoning above alone. Listed under Backend Plan and to be repeated in the implementation PR description.
- Comment (tracker, 45 other comments): 44 framework-written "Plan PR opened for FEAT-1: {url}" link comments and one earlier autonomous run's answer to the four points (newest 2026-12-05). → Not acted on: they request nothing. The 2026-12-05 answer's code claims were re-checked rather than trusted; one is now stale: it names 2273b2b7 as the last commit to touch `main.py`, while on today's main it is 2ffed2b1 (content identical to 2273b2b7).
- Merged since the last plan: n/a (fresh plan, branched from current main at 23f48033; no prior plan on this branch).

## Plan Overview
One read-only backend endpoint, `GET /api/time`, in two new files: a Pydantic response schema in `backend/app/schemas/server_time.py` that pins the `+00:00` offset and rejects naive datetimes, and a router in `backend/app/routers/server_time.py` that reads the clock per request. The router is registered in `backend/app/main.py`. No service, repository, model, migration, frontend or external API. No database is needed to answer. Tests: unit tests for the schema and route declaration, integration tests over the real HTTP cycle, and one more route-registration assertion in the existing app-factory unit test.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time as `ServerTimeResponse`. Router `APIRouter(prefix="/api", tags=["time"])`, handler `get_server_time()` declared with `response_model=ServerTimeResponse`, body `return ServerTimeResponse(now=datetime.now(timezone.utc))`. The clock is read inside the handler, never at import or in a default, so each request gets a fresh value.
- Schema: `ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (Pydantic rejects a naive datetime at construction) and `timezone: Literal["UTC"] = "UTC"`. A `@field_serializer("now")` returns `value.astimezone(timezone.utc).isoformat()`, so the JSON value always ends in `+00:00` (never `Z`, never naive), including when an aware non-UTC datetime is passed in. Docstring states the `+00:00` choice.
- Registration in `backend/app/main.py`: add `from app.routers.server_time import router as server_time_router` between the `notes` and `version` imports; add `app.include_router(server_time_router)` after `app.include_router(health_router)`. Update the module docstring's list of registering features to name FEAT-1. Nothing else in the file changes.
- Service layer: none, by design (planned deviation from `coding_standards.md` Section 2.2, see Re-Plan Feedback point 4).
- Repository layer: none.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters.
- Response: 200, `application/json`:
  ```json
  {"now": "2026-12-05T15:40:44.123456+00:00", "timezone": "UTC"}
  ```
  `now` is ISO 8601, always UTC, always suffixed `+00:00`, microsecond precision as `isoformat()` emits it (microseconds are omitted by `isoformat()` only when exactly zero). `timezone` is always the literal `"UTC"`. Other methods on the path return 405 (FastAPI default).

## Technology Selection
- Current time: chose stdlib `datetime.now(timezone.utc)` over any time library; the standard library covers it fully.
- Offset pinning and naive rejection: chose Pydantic's (already installed, 2.13.4) `AwareDatetime` plus a `field_serializer` over a hand-written validator or string formatting in the router; the installed dependency covers both rules declaratively.
- Freshness tests: chose bracketing the response between two `datetime.now(timezone.utc)` reads in the test, plus a strict ordering of two consecutive calls, over adding `freezegun` or `time-machine`; no new test dependency is needed, and no fixed sleep is used.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema, `AwareDatetime` field with the `+00:00` serializer, `timezone` literal.
- [B] backend/app/routers/server_time.py: `GET /api/time` router, reads the clock per request.
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema serializer, naive rejection, timezone literal and the route's declared response model.
- [B] backend/tests/integration/test_server_time_integration.py: integration tests for status, exact shape, offset suffix, per-request freshness and the 405 error case.
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan.
- [G] .claude/artifacts/FEAT-1/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3).

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` at the insertion point above; docstring names FEAT-1.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`.

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure, and neither file lists endpoints today.

## Testing Strategy
- Unit tests: schema behaviour (serializer emits `+00:00`, converts aware non-UTC input to UTC, rejects naive input with `ValidationError`, `timezone` is `"UTC"`) and the route declaring `ServerTimeResponse` as its response model; app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_unit.py`; registration test added to the existing `test_main_unit.py`)
- Integration tests: real HTTP cycle through the session `client` fixture: 200 and exact key set, `now` parses with `datetime.fromisoformat` and has `utcoffset() == timedelta(0)`, exact `+00:00` suffix, value bracketed by the test's own clock reads before and after the request, two consecutive calls strictly increasing, and `POST /api/time` returns 405. No database is needed (the lifespan skips schema setup when `DATABASE_URL` is unset).
  - Directory: backend/tests/integration/
- E2E tests: none warranted. E2E Tests is ENABLED, but no criterion involves navigation or interaction through a UI: the feature has no frontend.
  - Directory: e2e/tests/
  - File: none (would be `FEAT-1_server_time_endpoint.spec.ts`)
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (a non-GET method returns 405), written at API level since there is no UI.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone: "UTC"` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone` | verifying it needs no navigation or interaction: it is a router response over HTTP, and there is no UI |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Integration, Unit | `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_now_is_computed_per_request`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_converts_aware_datetime_to_utc` | verifying it needs no navigation or interaction: it is router freshness plus a schema validation rule |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_get_time_route_declares_server_time_response_model` | verifying it needs no navigation or interaction: it is a structural property of the route declaration |
| 4 | Unit and integration tests cover shape, offset and freshness | Unit, Integration | `test_server_time_response_serializes_now_with_plus_zero_offset`, `test_server_time_response_timezone_is_utc`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_is_computed_per_request` | verifying it needs no navigation or interaction: it is satisfied by the existence and passing of these backend tests |

Additional tests, not mapped to a single criterion: `test_create_app_registers_server_time_route` (unit, registration), `test_post_time_returns_405_method_not_allowed` (integration, the router's one reachable error case).

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `now` and `timezone: "UTC"` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/time, Then the status is 200 and the body has exactly `now` and `timezone`, with `timezone` "UTC" |
| 2 | per request, UTC, explicit offset, never naive | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When a client sends GET /api/time twice a second apart, Then both `now` values end in `+00:00` and the second is later than the first |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document at /openapi.json, When the GET /api/time 200 response is inspected, Then it references the `ServerTimeResponse` schema |
| 4 | tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the backend test suite, When the FEAT-1 unit and integration test files run, Then the run passes |

## Manual verification plan
This feature has no UI. Every check below is made against the running backend with a terminal and a browser address bar, which is the observable surface.

### Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: "UTC"`
Prerequisites: the backend is running locally (per `docs/DEVELOPMENT.md`), reachable at its configured host port, below written as `http://localhost:8000`; substitute the port your stack publishes. No database is needed.
1. Run `curl -i http://localhost:8000/api/time` → the first line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body → it has exactly two keys, `now` and `timezone`, for example `{"now":"2026-12-05T15:40:44.123456+00:00","timezone":"UTC"}`.
3. Open `http://localhost:8000/api/time` in a browser → the same JSON shape is shown.

### Criterion 2: `now` is computed per request, UTC with an explicit offset, never naive
Prerequisites: as Criterion 1.
1. Run `curl -s http://localhost:8000/api/time`, wait about one second, run it again → two bodies whose `now` values differ, the second later than the first.
2. Look at the end of each `now` value → each ends in exactly `+00:00` (not `Z`, and not missing an offset).
3. Compare the `now` value with `date -u` run in the same terminal → the hour and minute match current UTC, not local time.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as Criterion 1.
1. Open `http://localhost:8000/docs` in a browser and expand `GET /api/time` → the 200 response's schema is named `ServerTimeResponse`, with fields `now` (string, date-time) and `timezone`.
2. Open `backend/app/schemas/server_time.py` → it defines `class ServerTimeResponse(BaseModel)`; `backend/app/routers/server_time.py` returns a `ServerTimeResponse`, not a dict literal.

### Criterion 4: unit and integration tests cover shape, offset and freshness
Prerequisites: a checkout of the feature branch with backend dependencies installed (`uv`).
1. From the repo root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test, and the command exits 0.
2. Read the test names in the two new files → there is a test asserting the exact `+00:00` suffix, one asserting the key set and `timezone`, and one asserting two calls differ.
