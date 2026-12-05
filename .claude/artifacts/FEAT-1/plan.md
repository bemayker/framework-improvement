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
> Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. **It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.**
>
> ## How the measured run uses this item (operator instructions, not part of the feature)
>
> 1. `/plan-feature TEST-09` **before** Arm C's item (TEST-06) merges. Leave it at `plan_review`; a re-plan is only possible there (baseline Section 5.3).
> 2. After TEST-06 merges to `main` (its squash touches `backend/app/main.py`), post the re-plan comment on this item and run `/plan-feature TEST-09` again.
> 3. **Pass:** the merged-since check reports a non-clean verdict naming the overlapping commit, and the re-plan answers the comment point by point (MDF-008). **`verdict=clean` on this item is a failed setup, not a pass** (baseline Section 5.2).
> 4. Do not build it before step 3 has been recorded. Whether it is then built is the operator's choice; it is not one of the items the baseline's numbers are compared on.

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
The item carries 45 tracker comments; 44 are framework-written link or answer comments from earlier (closed) plan PRs and ask for nothing, so they are not listed. The one actionable comment ("Re-plan requested before build. Four points, please answer each one explicitly in the revised plan.") is recorded point by point below.

- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py — the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: checked against `origin/main` at 47a43027 (this branch's base). The premise is half true. 73e544c8 is real and is an ancestor of main: it added `from app.routers.echo import router as echo_router` and `app.include_router(echo_router)` to `create_app()`. But it was later reverted, and the echo registration has been added and removed many times since (`git log -S echo_router origin/main -- backend/app/main.py`, latest removal 9dcba19b, followed by further sandbox resets up to 2273b2b7, the last commit to touch the file). As main stands now, `backend/app/main.py` imports and registers exactly three routers, in this order: `version_router`, `notes_router`, `health_router`. There is no echo router, and `backend/app/routers/echo.py` and `backend/app/schemas/echo.py` do not exist. So what changed against the comment's picture is that the TEST-06 lines it describes are absent. The insertion point is therefore: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (alphabetical, matching the existing block), and `app.include_router(server_time_router)` goes after `app.include_router(health_router)`, as the last registration. The module docstring's list of registering features gains FEAT-1. If TEST-06 lands again before this builds, the conflict is a two-line textual one in the same block and is resolved by keeping both registrations.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, by the user's decision in this planning session (2026-12-05): `GET /api/echo` is TEST-06's scope and no FEAT-1 acceptance criterion asks for it, so adding it here would be gold plating (`user_story_alignment.md` Section 3). No echo criterion, file or test is planned.
- Comment (tracker), point 3: "The acceptance criterion says "ISO 8601 UTC with explicit offset" without spelling the offset. Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. Reason: the criterion says "explicit offset", and `+00:00` is a numeric offset by any reading, while `Z` is a zone designator a strict reader could dispute. This is a real decision and not a default: Pydantic 2.13.4 (the locked version) serialises an aware UTC datetime as `...Z` in JSON mode, so the schema carries a `field_serializer` on `now` that returns `value.astimezone(timezone.utc).isoformat()`, which ends in `+00:00`, and its docstring states the choice. Covered by `test_server_time_response_serialises_now_with_plus_zero_offset` (unit) and `test_get_time_now_ends_with_plus_zero_offset` (integration), both asserting the exact suffix `+00:00` and that the string does not end in `Z`.
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06: coding_standards.md Section 2.2's Router -> Service -> Repository pattern is scoped to business logic and transactional boundaries, and reading a clock is neither. Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module. The router reads the clock itself through a small module-level `utc_now()` function in `backend/app/routers/server_time.py`. Recorded as a planned deviation under `## Backend Plan`. Reason: `coding_standards.md` Section 2.2 places business logic and transactional boundaries in the service, and reading `datetime.now(timezone.utc)` is neither; a service wrapping one stdlib call would add a module and a test file with no logic in either. The existing `version_service.py` and `health_service.py` precedents are not followed because those wrap real logic (package metadata lookup with a fallback; a database probe). I did not open TEST-06's plan to confirm "the decision taken on TEST-06" (planners do not read another item's plan), so the deviation stands on the reason above rather than on that precedent.
- Merged since the last plan: n/a (fresh plan, branched from current main at 47a43027; no previous FEAT-1 plan exists).

## Plan Overview
Backend only. Add `GET /api/time`, which returns `{"now": "<UTC datetime ending in +00:00>", "timezone": "UTC"}`, with `now` read from the clock on every request. The response is a Pydantic schema (`ServerTimeResponse`) in `backend/app/schemas/server_time.py` that rejects naive datetimes (`AwareDatetime`) and pins the serialised offset to `+00:00`. The router `backend/app/routers/server_time.py` follows the version router's shape (prefix `/api`, `response_model`), has no service layer (planned deviation, Re-Plan Feedback point 4), and is registered in `create_app()` in `backend/app/main.py`. Tests: unit tests for the schema and the per-call clock read, integration tests through the real HTTP cycle for shape, offset, freshness and the 405 error case, and a route-registration unit test beside the existing ones. No database, no frontend, no new dependency. The module is named `server_time` rather than `time`, to avoid shadowing confusion with the stdlib `time` module, and because the downstream item BUG-01 already refers to a `server_time` router.

## Frontend Plan
No frontend changes required. Design reference notes: AI freestyle (Design Reference mode NONE, and this item renders no UI).

## Backend Plan
- Endpoints: `GET /api/time`, returns 200 with `ServerTimeResponse`. No query or path parameters. Any other method on the path returns FastAPI's 405.
- Router (`backend/app/routers/server_time.py`): `router = APIRouter(prefix="/api", tags=["time"])`; a module-level `def utc_now() -> datetime: return datetime.now(timezone.utc)`; handler `@router.get("/time", response_model=ServerTimeResponse) def get_server_time() -> ServerTimeResponse: return ServerTimeResponse(now=utc_now())`. The clock is read inside the handler on every call, never at import time and never cached. `utc_now` is a module attribute so a unit test can replace it.
- Schema (`backend/app/schemas/server_time.py`): `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (pydantic rejects a naive datetime at construction) and `timezone: Literal["UTC"] = "UTC"`; `@field_serializer("now")` returning `value.astimezone(timezone.utc).isoformat()`, so the JSON value is always UTC and always ends in `+00:00` (Pydantic's own default would be `Z`). The docstring states the `+00:00` choice and why.
- Service layer: none. Planned deviation from `coding_standards.md` Section 2.2 (Router, Service, Repository): reading the clock is neither business logic nor a transactional boundary, so no `server_time_service.py` is created (tracker comment point 4).
- Repository layer: none, no data access.
- Migrations: none.
- Registration (`backend/app/main.py`): import `server_time_router` between the `notes` and `version` imports; `app.include_router(server_time_router)` after `app.include_router(health_router)`; docstring names FEAT-1 as registering the server time router. Nothing else in `main.py` changes (CORS middleware already allows `GET`).
- Out of scope, deliberately: no `Cache-Control` header (that is BUG-01's subject, a downstream item), no query parameter for another timezone, no echo endpoint (point 2).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no parameters.
- Response: 200, `application/json`, shape `{"now": string (ISO 8601, UTC, ends in +00:00), "timezone": "UTC"}`. Example:

```json
{"now": "2026-12-05T07:11:12.345678+00:00", "timezone": "UTC"}
```

- Error: any method other than GET (for example POST) returns 405 with FastAPI's default body.

## Technology Selection
- UTC timestamp: chose the standard library's `datetime.now(timezone.utc)` and `datetime.isoformat()` over any date library, because the stdlib covers an aware UTC timestamp and its ISO 8601 form fully.
- Naive-datetime guard: chose Pydantic's built-in `AwareDatetime` type (already installed, pydantic 2.13.4) over a hand-written validator, because it rejects naive values at construction with no custom code.
- Offset pinning: chose a Pydantic `field_serializer` (already installed) over a custom JSON encoder or a string-typed field, because it keeps `now` a real datetime in the schema while fixing the serialised suffix to `+00:00`.
- Router and schema modules: no stdlib call, native platform feature or installed dependency covers an application endpoint, so they are built here on the installed FastAPI and Pydantic. No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema, `now` as `AwareDatetime` serialised with a `+00:00` offset, `timezone` as `Literal["UTC"]`.
- [B] backend/app/routers/server_time.py: `GET /api/time` router with the module-level `utc_now()` clock read; no service layer (planned deviation).
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema (shape, offset suffix, naive rejection, non-UTC input converted to UTC) and for the handler reading the clock per call.
- [B] backend/tests/integration/test_server_time_integration.py: integration tests through the full HTTP cycle (200 and shape, `+00:00` suffix and parseable aware UTC value, two calls a second apart differ, POST returns 405).
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per acceptance criterion plus one edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from this plan's Manual verification plan.
- [G] .claude/artifacts/FEAT-1/uat_script.md: the artifact copy of the manual UAT script that build-feature writes.

### Modified files
- [B] backend/app/main.py: import `server_time_router` and register it with `app.include_router(server_time_router)` after the health router; docstring mentions FEAT-1.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route`, asserting `/api/time` is among the app's custom routes.

No dependency changes, so no lockfile entry. `README.md` and `docs/DEVELOPMENT.md` need no edit: this item changes no project structure, run configuration, dependency or test infrastructure. No E2E spec is planned: no criterion needs the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `ServerTimeResponse` (serialised shape, exact `+00:00` suffix, never `Z`, naive datetime rejected with a `ValidationError`, a non-UTC aware input serialised converted to UTC, `timezone` fixed to `UTC`); the router handler `get_server_time()` called directly with `utc_now` monkeypatched to return two different instants, asserting each call returns the instant read at that call (per-request computation, deterministic, no sleep); the route registration in `create_app()`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (test_server_time_unit.py; the registration test extends test_main_unit.py)
- Integration tests: `GET /api/time` through the session `client` fixture: 200 and exact key set `{"now", "timezone"}` with `timezone == "UTC"`; `now` ends in `+00:00`, parses with `datetime.fromisoformat` to an aware value whose `utcoffset()` is zero; two requests separated by `time.sleep(1)` return values that differ and whose difference is at least one second (the criterion's own wording; it costs the suite one second); `POST /api/time` returns 405. No database is needed, so these tests do not use the database fixtures and run without `DATABASE_URL`.
  - Directory: backend/tests/integration/
- E2E tests: none for this item. E2E Tests is ENABLED, but no acceptance criterion requires navigation or interaction through the UI (`testing_standards.md` Section 6, asked per criterion), and the item has no frontend.
  - Directory: e2e/tests/ (unused by this item)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (POST returns 405), and the manual script.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone`, `test_post_time_returns_405_method_not_allowed` | verifying it needs no navigation or interaction: it is a router response through the HTTP cycle, and the item has no UI |
| 2 | `now` is computed per request, serialised in UTC with an explicit offset, never naive | Integration and Unit | `test_get_time_two_calls_a_second_apart_differ`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_server_time_reads_clock_on_each_call`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_converts_non_utc_input_to_utc` | verifying it needs no navigation or interaction: it is clock-read and serialisation behaviour of the router and schema |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/`, not a bare dict | Unit | `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_server_time_response_timezone_is_utc` | verifying it needs no navigation or interaction: it is a structural property of the code, checked by testing the schema directly (the reviewer confirms the router returns the schema) |
| 4 | Unit and integration tests cover the shape, the offset and the per-request freshness | Unit and Integration | `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_server_time_reads_clock_on_each_call`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_two_calls_a_second_apart_differ`, `test_create_app_registers_time_route` | verifying it needs no navigation or interaction: the criterion is the existence and passing of these tests |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone: "UTC"` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/time, Then the status is 200 and the body has exactly `now` and `timezone`, with `timezone` equal to `UTC` |
| 2 | `now` computed per request, UTC, explicit offset, never naive | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When a client calls GET /api/time twice one second apart, Then both `now` values end in `+00:00` and the second is at least one second later than the first |
| 3 | Response body defined by a Pydantic schema | covered at Unit, see Criterion coverage | Given the backend source, When a reviewer opens the time router, Then it returns `ServerTimeResponse` from `backend/app/schemas/server_time.py` and no dict literal |
| 4 | Unit and integration tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the repository, When the backend unit and integration suites run, Then the FEAT-1 tests pass |

## Manual verification plan
This item has no UI, so every check below is an HTTP or source check rather than a click path. The backend runs at `http://localhost:8000` when started with `uv run --directory backend uvicorn app.main:app --port 8000`; if the stack is started another way, substitute its backend port.

### Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`
Prerequisites: the backend is running on port 8000 (no database is needed for this endpoint).
1. Run `curl -s -i http://localhost:8000/api/time` in a terminal → the status line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body of the same response → it is one JSON object with exactly two keys, `now` and `timezone`, and `timezone` is the string `UTC`.
3. Run `curl -s -i -X POST http://localhost:8000/api/time` → the status line reads `HTTP/1.1 405 Method Not Allowed`.

### Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive
Prerequisites: the backend is running on port 8000.
1. Run `curl -s http://localhost:8000/api/time` → note the `now` value; it looks like `2026-12-05T07:11:12.345678+00:00` and ends in exactly `+00:00` (not `Z`, not another offset).
2. Wait about one second, then run the same command again → the new `now` value also ends in `+00:00` and is about one second later than the value from step 1.
3. Compare the date and hour in `now` with UTC time on your machine (`date -u`) → they match, whatever your local timezone is.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the branch is checked out.
1. Open `backend/app/schemas/server_time.py` → it defines `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime`, `timezone: Literal["UTC"]`, and a `field_serializer` for `now` whose docstring states the `+00:00` choice.
2. Open `backend/app/routers/server_time.py` → the handler is declared with `response_model=ServerTimeResponse` and returns `ServerTimeResponse(now=utc_now())`; there is no dict literal for the body.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: a database is not needed for these tests; the backend dependencies are installed (`uv sync --directory backend`).
1. Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the summary line reports no failed or errored test and the command exits 0.
3. Open both test files → each criterion's tests named in the Criterion coverage table are present, including one asserting the exact `+00:00` suffix and one making two calls a second apart.
