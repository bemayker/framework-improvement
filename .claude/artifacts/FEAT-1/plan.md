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
> * `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
> * `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
> * The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
> * Unit and integration tests cover the shape, the offset and the per-request freshness.
>
> ## Notes
>
> Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. **It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.**
>
> ## How the measured run uses this item (operator instructions, not part of the feature)
>
> (Operator steps 1 to 4 omitted here: they instruct the run operator, not the build. See the tracker item.)

## Acceptance Criteria
- [ ] 1. `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] 2. `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] 4. Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
The tracker carries 47 top-level comments. 46 are the framework's own "Plan PR opened for FEAT-1: {url}" notices and one autonomous-run report; they ask for nothing and change nothing in this plan. The one actionable comment has four points, answered one by one below.

- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py, the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at `d37a9cce`, and the premise does not hold for main as it now stands. `73e544c8` (feat(TEST-06): Echo endpoint, #35, 2026-09-14) is in main's history and did change `main.py` (6 lines) and add `backend/app/routers/echo.py`, but a later sandbox reset removed it: `git log origin/main -- backend/app/routers/echo.py` ends at `9dcba19b` (chore: reset the sandbox after release run 0.3.443 T8, #326), and `git ls-tree origin/main backend/app/routers/` lists only `health.py`, `notes.py` and `version.py`. Today `create_app()` in `backend/app/main.py` registers, in order, `version_router`, `notes_router`, `health_router`, with imports at lines 20 to 22 in alphabetical order. What changed relative to the comment's picture: nothing of TEST-06 is on main, so there is no echo registration to sit beside. Insertion point: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (keeping alphabetical order), and `app.include_router(server_time_router)` goes after `app.include_router(health_router)`, as the last registration. TEST-06 (`to test`) and TEST-07 (`to test`) each still have an open branch that appends a registration at that same spot, so whichever of the three merges second gets a one-line textual conflict in `main.py`; it is resolved by keeping both lines (see `shared_risks.md`).
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, because `/api/echo` is a different work item's endpoint. TEST-06 "Echo endpoint" owns it and is in review on `feature/TEST-06-echo-endpoint`, and BUG-05 and TEST-11 both specify its whitespace behaviour, in opposite directions. Adding it here would put a second, competing `/api/echo` route on main whenever TEST-06 merges, without the criteria that decide its behaviour, and would put an endpoint outside FEAT-1's acceptance criteria into the FEAT-1 diff (`user_story_alignment.md` Section 3). Landing the two registrations together saves one line of merge resolution, which is less than what the duplicate route costs. If the stakeholder still wants echo on main sooner, the route is to merge or re-plan TEST-06, not to grow FEAT-1.
- Comment (tracker), point 3: "The acceptance criterion says "ISO 8601 UTC with explicit offset" without spelling the offset. Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. Reason: the criterion asks for an explicit offset, and `+00:00` is a numeric offset, while `Z` is the UTC designator that a reader of the criterion could reasonably say is not one. Pinning it takes code, not just a choice: the installed Pydantic (2.13.4, per `backend/uv.lock`) serializes a UTC-aware datetime to JSON with a `Z` suffix by default, so a plain `now: datetime` field would ship `Z`. The schema therefore declares the choice itself: a module constant `UTC_OFFSET_SUFFIX = "+00:00"` and a `field_serializer("now")` that converts to UTC and emits `isoformat()`, which ends in `+00:00`. Covered by `test_server_time_response_serializes_now_with_plus_zero_offset_suffix` (unit, exact suffix) and `test_get_time_now_ends_with_plus_zero_offset` (integration, exact suffix on the real HTTP body, and asserts the body does not end in `Z`).
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06: coding_standards.md Section 2.2's Router -> Service -> Repository pattern is scoped to business logic and transactional boundaries, and reading a clock is neither. Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module, recorded as a planned deviation under `## Backend Plan` → `Service layer`. The router reads the clock through a one-line module-level `utc_now()` in `backend/app/routers/server_time.py`, which is also what the unit tests replace to prove per-request freshness. One fact the comment leaves out: the precedent on main is mixed. TEST-05's version endpoint does have a service (`backend/app/services/version_service.py`), because it carries a fallback branch with logging; the clock read has no branch and no logic, which is why it does not get one. TEST-06's own decision is not on main (see point 1), so this plan rests on the reasoning, not on that precedent.
- Merged since the last plan: n/a (fresh plan, branched from current `origin/main` at `d37a9cce`, no `[merged-since]` lines).

### Assumptions recorded (no blocking questions)
- The `now` value keeps microsecond precision (Python's `isoformat()` output, e.g. `2026-12-06T10:15:30.123456+00:00`). The criterion pins the offset, not the precision; microseconds also make two back-to-back calls differ, which is what criterion 2 tests.
- No `Cache-Control` header. Caching is not in FEAT-1's criteria; it belongs to its downstream item BUG-01 ("Server time is served stale from the edge cache").
- Module and file names use `server_time` (`routers/server_time.py`, `schemas/server_time.py`), matching what the downstream BUG-01 row in `feature_map.md` refers to ("registers a server_time router"), so that item finds the files it expects.

## Plan Overview
One read-only backend endpoint, `GET /api/time`, built from a Pydantic response schema and a router, registered in the existing app factory. There is no frontend, database, service or external-API work. The schema owns the serialization contract (aware datetime only, converted to UTC, `+00:00` suffix, `timezone` fixed to `"UTC"`). The router reads the clock once per request. Tests: unit (schema serialization and validation, per-request freshness with a fake clock, route registration) and integration (real HTTP cycle through `TestClient`). UAT artifacts follow the TEST-02 pattern for an endpoint with no UI: `curl` checks against the compose stack.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current time in UTC so a client can compute clock skew. Router `backend/app/routers/server_time.py`: `router = APIRouter(prefix="/api", tags=["time"])`, a module-level `def utc_now() -> datetime: return datetime.now(UTC)` (stdlib `datetime.UTC`), and `@router.get("/time", response_model=ServerTimeResponse) def get_time() -> ServerTimeResponse: return ServerTimeResponse(now=utc_now())`. The handler takes no parameters and has no branches.
- Schema: `backend/app/schemas/server_time.py`, `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (Pydantic's own type, which rejects a naive datetime at construction) and `timezone: Literal["UTC"] = "UTC"`, plus `UTC_OFFSET_SUFFIX = "+00:00"` and `@field_serializer("now") def serialize_now(self, value: datetime) -> str: return value.astimezone(UTC).isoformat()`. The docstring states the `+00:00` choice and why (Pydantic would otherwise emit `Z`).
- Registration: `backend/app/main.py`, import between the `notes` and `version` router imports, and `app.include_router(server_time_router)` after `app.include_router(health_router)`. Also add FEAT-1 to the module docstring's list of routers registered here. Nothing else in `create_app()` or `lifespan` changes (the CORS `allow_methods=["GET", "POST"]` already covers GET).
- Service layer: none. **Planned deviation from `coding_standards.md` Section 2.2** (Router, Service, Repository; its text lives in the plugin's `coding_standards/backend_frontend.md`): reading the clock is neither business logic nor a transactional boundary, so a service module would be a pass-through with nothing to test that the router test does not already cover. Recorded here at the tracker comment's request (point 4); the PR description lists it as a deviation.
- Repository layer: none; the endpoint touches no data.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query parameters, no headers required.
- Response: 200, `application/json`, schema `ServerTimeResponse`:

```json
{"now": "2026-12-06T10:15:30.123456+00:00", "timezone": "UTC"}
```

  `now` always ends in `+00:00` (never `Z`, never a naive timestamp with no offset), and is the server clock at the moment the request was handled. `timezone` is always the literal string `"UTC"`. Any other method on `/api/time` answers 405 (FastAPI default), as for `/api/version`.

## Technology Selection
- `backend/app/routers/server_time.py` clock read: chose the standard library's `datetime.now(UTC)` over a time library (`pendulum`, `arrow`), because the stdlib returns an aware UTC datetime directly and nothing more is needed.
- `backend/app/schemas/server_time.py` (`ServerTimeResponse`): chose Pydantic's `AwareDatetime` and `field_serializer` (Pydantic 2.13.4, already installed through FastAPI) over a hand-written tzinfo check and string formatting, because the installed type already refuses naive datetimes and one serializer pins the `+00:00` suffix that Pydantic's default `Z` would otherwise replace.
- No new dependency: nothing is added to `backend/pyproject.toml`, so `backend/uv.lock` does not change.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now: AwareDatetime` serialized in UTC with the `+00:00` suffix, `timezone: Literal["UTC"]`) and the `UTC_OFFSET_SUFFIX` constant
- [B] backend/app/routers/server_time.py: `GET /api/time` router with the module-level `utc_now()` clock read
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema's serialization and validation and the handler's per-request clock read
- [B] backend/tests/integration/test_server_time_integration.py: integration tests for `GET /api/time` through the full HTTP cycle
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (UAT Generation is ENABLED)
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/FEAT-1/uat_script.md: the copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import `server_time_router` and register it after `health_router`; add FEAT-1 to the module docstring
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route`

No dependency changes, so no lockfile entry. No `README.md` or `docs/DEVELOPMENT.md` change: neither file lists the API's endpoints (checked: no `/api/version`, `/api/health` or `/api/notes` in either), and FEAT-1 changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the schema (serialization to the exact `+00:00` suffix, conversion of a non-UTC aware datetime to UTC, rejection of a naive datetime, fixed `timezone`), the handler `get_time()` called directly with `app.routers.server_time.utc_now` monkeypatched to a fake clock that advances one second per call (proves per-request computation deterministically, no sleep), and route registration in `create_app()`. No database, no network.
  - Directory: `backend/tests/unit/`
  - Naming: `test_{module}_unit.py`, so `test_server_time_unit.py`; plus one test added to the existing `test_main_unit.py`
- Integration tests: the real HTTP cycle via the session-scoped `client` fixture in `backend/tests/conftest.py`: 200 with exactly the two keys, the exact `+00:00` suffix on the wire, two real calls returning different, increasing `now` values, the OpenAPI schema naming `ServerTimeResponse` for the route, and 405 on POST. No database is needed (the lifespan only warns when `DATABASE_URL` is unset, as `test_version_integration.py` already relies on).
  - Directory: `backend/tests/integration/`
  - Naming: `test_server_time_integration.py`
- E2E tests: none warranted. E2E Tests is ENABLED, but no acceptance criterion involves navigation or interaction through the UI: no frontend consumes `/api/time` (`testing_standards.md` Section 6, asked per criterion below).
  - Directory: `e2e/tests/` (no spec for FEAT-1)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus a non-GET edge case, phrased as HTTP requests against the compose stack (TEST-02 pattern), and the manual script from `## Manual verification plan`.
  - Directory: `e2e/uat/scenarios/` and `e2e/uat/scripts/`

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone`, `test_post_time_returns_405_method_not_allowed` | Verifying it needs no navigation or interaction: no UI calls this endpoint, it is a router response |
| 2 | `now` computed per request, UTC, explicit offset, never naive | Unit and Integration | `test_get_time_computes_now_per_request`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`, `test_server_time_response_converts_non_utc_aware_datetime_to_utc`, `test_server_time_response_rejects_naive_datetime`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_two_calls_return_different_now` | Verifying it needs no navigation or interaction: it is a serialization rule and a per-call clock read, checked on the schema and the HTTP body |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit and Integration | `test_server_time_response_timezone_is_fixed_to_utc`, `test_openapi_declares_server_time_response_for_time_route` | Verifying it needs no navigation or interaction: it is a code-structure property, visible in the schema class and the OpenAPI document |
| 4 | Unit and integration tests cover the shape, the offset and the per-request freshness | Unit and Integration | `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_two_calls_return_different_now`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`, `test_get_time_computes_now_per_request`, `test_create_app_registers_time_route` | Verifying it needs no navigation or interaction: the criterion is about the test suite itself, satisfied by the unit and integration tests named here passing |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone` | covered at Integration, see Criterion coverage | Given the backend runs from docker-compose.yml When a client sends GET "/api/time" Then the status is 200 And the body has exactly the keys "now" and "timezone" And "timezone" is "UTC" |
| 2 | `now` per request, UTC, explicit offset | covered at Unit and Integration, see Criterion coverage | Given the backend is running When a client sends GET "/api/time" twice, one second apart Then both "now" values end in "+00:00" And the second is about one second later than the first |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit and Integration, see Criterion coverage | Given the backend is running When a client fetches "/openapi.json" Then the GET "/api/time" 200 response references the schema "ServerTimeResponse" |
| 4 | Unit and integration tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the repository is checked out When the FEAT-1 unit and integration test files are run Then the run passes with no failed or errored test |

## Manual verification plan
No criterion is verifiable through the application's own UI: no frontend page calls `GET /api/time`. The observable check is the HTTP response, read with `curl` in a terminal, plus FastAPI's built-in `/docs` page for criterion 3.

### Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`
Prerequisites: Docker running; repository on branch `feature/FEAT-1-server-time-endpoint`; from the repository root, `docker compose up -d --build` has finished and `docker compose ps` shows the `backend` service running (published on host port `8010`).
1. In a terminal run `curl -i http://localhost:8010/api/time` → the first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body → it has exactly two keys, for example `{"now":"2026-12-06T10:15:30.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC`.
3. Run `curl -i -X POST http://localhost:8010/api/time` → `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive
Prerequisites: the stack from criterion 1 is still up.
1. Run `curl -s http://localhost:8010/api/time; sleep 1; curl -s http://localhost:8010/api/time` → two JSON bodies print; their `now` values differ, and the second is about one second later than the first.
2. Look at the end of each `now` value → each ends in exactly `+00:00`; neither ends in `Z`, and neither lacks an offset.
3. Compare the `now` value with the current UTC time on your machine (`date -u`) → the hours and minutes match UTC, not your local time zone (any difference is clock skew, typically under a second).

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router
Prerequisites: the stack from criterion 1 is still up.
1. Open `http://localhost:8010/docs` in a browser → the Swagger UI page lists `GET /api/time` under the `time` tag.
2. Expand `GET /api/time` and look at the 200 response → its schema is named `ServerTimeResponse`, with `now` (string, date-time) and `timezone` (string, the only allowed value `UTC`).
3. Open `backend/app/routers/server_time.py` → the handler returns `ServerTimeResponse(...)` and contains no dict literal; `ServerTimeResponse` is imported from `app.schemas.server_time`.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: `uv` installed; dependencies synced with `uv sync --directory backend`. No database is needed for these files.
1. From the repository root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Open `backend/tests/unit/test_server_time_unit.py` and `backend/tests/integration/test_server_time_integration.py` → the test names in `### Criterion coverage` are present: shape (`test_get_time_returns_200_with_now_and_utc_timezone`), offset (`test_get_time_now_ends_with_plus_zero_offset`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`) and freshness (`test_get_time_computes_now_per_request`, `test_get_time_two_calls_return_different_now`).
