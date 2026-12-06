# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> A small backend feature created 2026-09-07 for measured run 3, Arm D (the re-plan and merged-since-check arm, MDF-008 and MDF-010). It exists to overlap a commit that will land on `main` during the run, not to be independent of it: it registers a router in `backend/app/main.py`, the file TEST-06 and TEST-07 also change. That overlap is the whole point (measured run 2 chose its Arm D item for independence and MDF-010 went unmeasured for the third time; `docs/measurement-baseline-0.3.132.md` Section 5.2).
>
> **What:** `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> **Notes:** Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.
>
> (The item's "How the measured run uses this item" block is operator instructions, not part of the feature, and is not planned here.)

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py, the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: verified against git, and the premise is half true. `73e544c8` (feat(TEST-06): Echo endpoint (#35), 2026-09-14) is an ancestor of `origin/main` and did add `from app.routers.echo import router as echo_router` plus `app.include_router(echo_router)` after the health registration. It is no longer in effect: the sandbox resets removed the echo router again (last commit touching `backend/app/routers/echo.py` is `9dcba19b`, #326), and `backend/app/routers/echo.py` and `backend/app/schemas/echo.py` do not exist on `origin/main` at `23557086`. The last commit touching `backend/app/main.py` is `4ad75b1f` (#1277), a reset that removed an earlier FEAT-1/BUG-01 `server_time` registration. So as main stands now, `create_app()` registers exactly three routers, in order `version_router`, `notes_router`, `health_router`, and imports them alphabetically (`health`, `notes`, `version`). Insertion point: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (keeps the alphabetical order), and `app.include_router(server_time_router)` goes after `app.include_router(health_router)`, as the last line before `return app`. The module docstring gains "FEAT-1 the server time router". If TEST-06 is re-delivered before this builds, the edit is still a pure two-line addition; the build re-reads `main.py` and keeps whatever registrations main then has.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, assumption recorded (`user_story_alignment.md` Sections 3 and 4), **plan PR reviewer: please confirm**. Reasons: (a) it is outside all four FEAT-1 acceptance criteria, so adding it is the gold plating `user_story_alignment.md` Section 3 forbids; (b) the echo endpoint is exactly TEST-06's scope (map row "Echo endpoint", branch `feature/TEST-06-echo-endpoint`), and building it here would create a second, competing implementation of a separate backlog item; (c) TEST-11 (trim whitespace) and BUG-05 (keep whitespace) both depend on TEST-06's echo endpoint and specify opposite behaviour, so whichever whitespace rule FEAT-1 picked would silently decide an open contradiction between two other items. If the reviewer confirms the echo endpoint should ship with FEAT-1, the reviewer should say so on the plan PR and a re-plan adds it with TEST-06's acceptance criteria as its contract.
- Comment (tracker), point 3: "Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: **`+00:00`**. Reason: the criterion asks for an "explicit offset", and `+00:00` is a numeric UTC offset, while `Z` is a zone designator. `+00:00` is also what Python's `datetime.isoformat()` writes for an aware UTC value. Pydantic v2 writes `Z` by default for a UTC datetime in JSON mode, so the schema pins the format with a `field_serializer` on `now` (API Contract below gives the exact output format), and the schema's docstring states the choice. Tests `test_server_time_response_serialises_now_with_plus_zero_offset` (unit) and `test_get_server_time_now_ends_with_plus_zero_offset` (integration) assert the string ends with `+00:00` and does not end with `Z`.
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06 ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module; recorded as a **planned deviation** under `## Backend Plan`. Checked against the text: `coding_standards.md` Section 2.2 prescribes Router → Service → Repository "when the project includes a backend with data persistence", puts business logic and transactional boundaries in the Service, and forbids business logic in the Router. This endpoint persists nothing and has no business rule: it reads the clock and hands the value to the schema, so there is no logic for a service to hold. Precedent verified: TEST-06's squash `73e544c8` added `routers/echo.py` and `schemas/echo.py` and no service module. Divergence noted: the existing version endpoint (TEST-05) does have a `version_service.py`; that is not followed here because the comment overrides it and because the version service holds a real fallback rule (missing package metadata), which this endpoint does not have. Wording note: the comment's phrase "scoped to business logic and transactional boundaries" is its summary, not Section 2.2's literal text; the conclusion is the same.
- Merged since the last plan: n/a (fresh plan, branched from current main at `23557086`; no previous FEAT-1 plan exists on this branch).

## Plan Overview
Backend only. One read-only endpoint, `GET /api/time`, in a new router `backend/app/routers/server_time.py`, returning a new Pydantic schema `ServerTimeResponse` from `backend/app/schemas/server_time.py`. The router reads `datetime.now(UTC)` per request, with no service layer (planned deviation, see Re-Plan Feedback point 4). The schema accepts only timezone-aware datetimes (`AwareDatetime`), so a naive value fails validation, and serialises `now` as UTC with the `+00:00` suffix. The router is registered in `backend/app/main.py`. Tests: unit (schema plus the router function with a fake clock) and integration (HTTP cycle through the shared `client` fixture). No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`, returns the server's current UTC time. `APIRouter(prefix="/api", tags=["time"])`, handler `get_server_time() -> ServerTimeResponse`, decorated `@router.get("/time", response_model=ServerTimeResponse)`, body `return ServerTimeResponse(now=datetime.now(UTC))`. `datetime` and `UTC` are imported at module level (`from datetime import UTC, datetime`) so the unit test can monkeypatch `app.routers.server_time.datetime` with a fake clock.
- Schema: `ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (pydantic, rejects naive datetimes with a validation error) and `timezone: Literal["UTC"] = "UTC"`. A `@field_serializer("now")` returns `value.astimezone(UTC).isoformat(timespec="microseconds")`, so the JSON is always `YYYY-MM-DDTHH:MM:SS.ffffff+00:00` (fixed width; a non-UTC aware input is converted to UTC first). The docstring states the `+00:00` choice and why `Z` is not used.
- Service layer: none. **Planned deviation** from `coding_standards.md` Section 2.2: no business logic and no transactional boundary exist; reading the clock is the whole behaviour (tracker comment point 4, TEST-06 precedent `73e544c8`).
- Repository layer: none (no persistence).
- Migrations: none.
- Registration (`backend/app/main.py`): import `from app.routers.server_time import router as server_time_router` between the `notes` and `version` imports; `app.include_router(server_time_router)` after `app.include_router(health_router)`; docstring lists FEAT-1. Nothing else in the factory changes (CORS already allows `GET`).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no parameters, no body.
- Response: 200, `application/json`, body defined by `ServerTimeResponse`:

```json
{"now": "2026-12-06T06:30:10.123456+00:00", "timezone": "UTC"}
```

  `now` is always UTC with the literal suffix `+00:00`, microsecond precision, never `Z`, never naive. `timezone` is always the string `UTC`. A non-GET method returns 405 (FastAPI default).

## Technology Selection
- Current time: chose the standard library's `datetime.now(UTC)` over any time library or a separate time service, because the stdlib covers an aware UTC timestamp fully.
- Naive-datetime guard: chose pydantic's built-in `AwareDatetime` type (installed through FastAPI, pydantic 2.13.4 in `uv.lock`) over a hand-written validator, because it already rejects naive values.
- Offset format: chose a pydantic `field_serializer` calling stdlib `isoformat(timespec="microseconds")` over pydantic's default datetime serialisation, because the default writes `Z` and the plan pins `+00:00`.
- Service module: none built (no logic to hold, see Backend Plan).
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema, `AwareDatetime` `now` with the `+00:00` field serializer, `timezone: Literal["UTC"]`
- [B] backend/app/routers/server_time.py: `GET /api/time` router, reads `datetime.now(UTC)` per request
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema (shape, offset suffix, naive rejection, UTC normalisation) and the router function with a fake clock (freshness, response model)
- [B] backend/tests/integration/test_server_time_integration.py: integration tests through the HTTP cycle (200 and shape, `+00:00` suffix, per-request freshness, 405 on POST)
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per acceptance criterion plus one edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/FEAT-1/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` after `health_router`; docstring names FEAT-1
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No lockfile changes: no dependency is added or changed. No `README.md` or `docs/DEVELOPMENT.md` change: neither lists endpoints, and project structure, run configuration, dependencies and test infrastructure are unchanged. No E2E spec: no criterion needs the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: the schema (field set, `+00:00` suffix, naive datetime rejected, non-UTC aware input normalised to UTC) and the router function `get_server_time()` called directly with `app.routers.server_time.datetime` monkeypatched to a fake clock returning two instants one second apart (proves `now` is read per call, not cached at import), plus the route's `response_model` is `ServerTimeResponse`; plus the app factory registers `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py → `test_server_time_unit.py`; registration test added to the existing `test_main_unit.py`
- Integration tests: full HTTP cycle through the session `client` fixture (no database needed; DATABASE_URL may be unset): 200 with exactly the keys `now` and `timezone`, `timezone == "UTC"`, `now` parses with `datetime.fromisoformat` to an aware value with `utcoffset() == timedelta(0)` and the string ends with `+00:00`; two consecutive requests return strictly increasing `now` values (microsecond precision, no sleep); POST returns 405.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. The feature has no UI and no criterion involves navigation or interaction (`testing_standards.md` Section 6, fourth question asked per criterion: no for all four). Calling the API from Playwright would be a router integration test (Section 5 anti-pattern).
  - Directory: e2e/tests/ (no file for this feature)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (POST returns 405), observed with an HTTP client since there is no UI.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_server_time_returns_200_with_now_and_utc_timezone`, `test_post_server_time_returns_405_method_not_allowed` | verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `now` is computed per request, UTC with an explicit offset, never naive | Unit | `test_get_server_time_reads_clock_per_call`, `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_normalises_non_utc_offset_to_utc`, `test_get_server_time_now_is_fresh_per_request`, `test_get_server_time_now_ends_with_plus_zero_offset` | verifying it needs no navigation or interaction: it is a clock read and a serialisation rule, proven deterministically with a fake clock at unit level and confirmed over HTTP at integration level |
| 3 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_get_server_time_route_uses_server_time_response_model`, `test_server_time_response_declares_now_and_timezone_fields`, `test_create_app_registers_server_time_route` | verifying it needs no navigation or interaction: it is a structural property of the router and schema |
| 4 | Unit and integration tests cover the shape, the offset and the per-request freshness | Integration | `test_get_server_time_returns_200_with_now_and_utc_timezone`, `test_get_server_time_now_ends_with_plus_zero_offset`, `test_get_server_time_now_is_fresh_per_request`, `test_get_server_time_reads_clock_per_call` | verifying it needs no navigation or interaction: it is a statement about the test suite, met by the unit and integration tests listed in rows 1 to 3 |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `now` and `timezone: UTC` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/time, Then the status is 200 and the body has `now` and `timezone` equal to `UTC` |
| 2 | `now` per request, UTC, explicit offset | covered at Unit, see Criterion coverage | Given the backend is running, When a client sends GET /api/time twice about a second apart, Then the two `now` values differ and both end with `+00:00` |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend is running, When a client opens the OpenAPI document, Then GET /api/time's 200 response references the `ServerTimeResponse` schema |
| 4 | Tests cover shape, offset, freshness | covered at Integration, see Criterion coverage | Given the repository, When the server time unit and integration tests run, Then the run passes |

## Manual verification plan
No criterion is verifiable through the frontend UI: this is an API-only feature. Each block below gives the observable HTTP check instead.

### Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: UTC`
Prerequisites: the stack is running with `docker compose up` from the repository root; the backend answers on http://localhost:8010.
1. In a terminal run `curl -s -i http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK` and the body is one JSON object such as `{"now":"2026-12-06T06:30:10.123456+00:00","timezone":"UTC"}`.
2. Look at the body keys → exactly two keys, `now` and `timezone`, and `timezone` is the string `UTC`.
3. Run `curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8010/api/time` → prints `405`.

### Criterion 2: `now` is computed per request, UTC with an explicit offset, never naive
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/time`, wait about one second, run it again → the two `now` values differ, and the second is later than the first.
2. Read the end of each `now` value → it ends with `+00:00` (not `Z`, and never without an offset).
3. Compare the time part with `date -u` on the same machine → it matches the current UTC time to within a few seconds.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open http://localhost:8010/docs in a browser and expand `GET /api/time` → the 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone`.
2. Open `backend/app/routers/server_time.py` → the handler is declared with `response_model=ServerTimeResponse` and returns a `ServerTimeResponse`, not a dict; the class lives in `backend/app/schemas/server_time.py`.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: uv installed; no database needed for these files.
1. Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. Read the test names in the two server time files → shape, `+00:00` offset and per-request freshness each have a named test (the ids in `### Criterion coverage`).
