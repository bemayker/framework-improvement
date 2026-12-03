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
> 1. `/plan-feature TEST-09` **before** Arm C's item (TEST-06) merges. Leave it at `plan_review`; a re-plan is only possible there (baseline Section 5.3).
> 2. After TEST-06 merges to `main` (its squash touches `backend/app/main.py`), post the re-plan comment on this item and run `/plan-feature TEST-09` again.
> 3. **Pass:** the merged-since check reports a non-clean verdict naming the overlapping commit, and the re-plan answers the comment point by point (MDF-008). **`verdict=clean` on this item is a failed setup, not a pass** (baseline Section 5.2).
> 4. Do not build it before step 3 has been recorded. Whether it is then built is the operator's choice; it is not one of the items the baseline's numbers are compared on.

## Acceptance Criteria
- [ ] 1. `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] 2. `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] 3. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] 4. Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
<!-- First plan on this branch. The item carries one actionable tracker comment (four points), answered point by point below. The other 41 tracker comments are the framework's own plan-PR link notes from earlier runs; they request nothing and are not acted on. Merged-since check: n/a (fresh plan, branched from current main 8dfa3c0d). -->
- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py, the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at 8dfa3c0d. 73e544c8 is an ancestor of main (it changed `backend/app/main.py` by 6 lines and added `backend/app/routers/echo.py`), but the echo router is NOT on main today: later sandbox resets removed it (last touch of `routers/echo.py` is reset 9dcba19b, #326; last touch of `main.py` is reset c7d23e37, #1101). `backend/app/main.py` on main imports and registers exactly three routers, in this order: `version_router`, `notes_router`, `health_router` (the `create_app()` block, after the `CORSMiddleware` call). Insertion point: one import `from app.routers.server_time import router as server_time_router` placed alphabetically between the `notes` and `version` imports, and one `app.include_router(server_time_router)` appended after `app.include_router(health_router)`. Also update the module docstring's list of who registers which router. What changed versus the comment's premise: no echo registration to sit beside; FEAT-1 adds the fourth registration to a three-router block.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, because: the echo endpoint is its own tracked item (TEST-06) with its own acceptance criteria, and three downstream items (TEST-11 trims whitespace, BUG-05 keeps it, CHORE-05) depend on that item's echo files and already specify contradictory behaviour for it; adding an unspecified echo here would create a second, criteria-less implementation of TEST-06's scope inside a time endpoint (`user_story_alignment.md` Section 3, no gold plating) and would widen this branch's overlap with those items. The comment states no behaviour for a missing or empty `msg`, which is exactly what TEST-11 and BUG-05 disagree on. The comment's own reason ("while you are in main.py") is convenience, not a correction of FEAT-1's description, so the override rule does not reach it. Recommendation recorded for the operator: if echo is wanted on main again, re-open or re-run TEST-06 rather than folding it into FEAT-1.
- Comment (tracker), point 3: "The acceptance criterion says ISO 8601 UTC with explicit offset without spelling the offset. Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. Reason: it is the numeric offset form, the literal reading of "explicit offset", and it is what Python's `datetime.isoformat()` emits for an aware UTC value. Pydantic v2's default JSON serialisation of an aware UTC datetime writes `Z`, so the schema carries an explicit `field_serializer` for `now` that converts to UTC and emits `isoformat()`, and the field's description and the class docstring state "always ends in +00:00, never Z, never naive". Tests assert the exact suffix: `test_server_time_response_serialises_now_with_plus_zero_offset` (unit, asserts `endswith("+00:00")` and not `endswith("Z")`) and `test_get_time_now_ends_with_plus_zero_offset` (integration, same assertion on the HTTP body).
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06: coding_standards.md Section 2.2's Router -> Service -> Repository pattern is scoped to business logic and transactional boundaries, and reading a clock is neither. Record it as a planned deviation rather than leaving it silent." → Addressed by: no service module. Recorded as a planned deviation in `## Backend Plan` (Service layer line). The router reads `datetime.now(timezone.utc)` once per request and returns it wrapped in the schema; there is no business rule, no transaction and no data access to layer. This also matches the item's own Notes ("following the TEST-06 shape", which was router plus schema, no service). The builder must name this deviation in the PR description.

## Plan Overview
One backend-only endpoint, `GET /api/time`, in two new files and one registration: a Pydantic response schema (`backend/app/schemas/server_time.py`) that types `now` as an aware datetime, pins its JSON form to `+00:00`, and fixes `timezone` to the literal `"UTC"`; a router (`backend/app/routers/server_time.py`) that reads the clock per request; and the router's registration in `backend/app/main.py`. No frontend, no database, no external API, no new dependency. Tests: unit (schema serialisation and rejection of naive values; router function freshness with a stubbed clock; registration in `create_app()`), integration (real HTTP cycle for shape, offset, freshness and the 405 error case). No E2E: no criterion involves UI navigation or interaction.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time` returns 200 and a `ServerTimeResponse` body. Router file `backend/app/routers/server_time.py`, `APIRouter(prefix="/api", tags=["time"])`, handler `get_server_time() -> ServerTimeResponse` with `response_model=ServerTimeResponse`, body `return ServerTimeResponse(now=datetime.now(timezone.utc))`. Import `datetime` as a module (`from datetime import datetime, timezone` is fine) so the unit test can stub the clock through `monkeypatch.setattr` on the router module's `datetime` name. No request input, so the only reachable error is method-not-allowed (405) on a non-GET.
- Schema: `backend/app/schemas/server_time.py`, `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (Pydantic's built-in type that rejects naive datetimes at validation, so "never naive" is enforced by the type rather than by convention) and `timezone: Literal["UTC"] = "UTC"`. A `@field_serializer("now")` returns `value.astimezone(timezone.utc).isoformat()`, so the JSON value always ends in `+00:00`, including when an aware non-UTC value is passed in. Docstring and `Field(description=...)` state the pinned suffix (tracker comment point 3).
- Service layer: none. Planned deviation from `coding_standards.md` Section 2.2 (Router to Service to Repository), per tracker comment point 4: reading the clock is neither business logic nor a transactional boundary, the item's Notes ask for the TEST-06 shape (router plus schema), and a one-line service would be an abstraction with nothing behind it (`coding_standards.md` Section 1, KISS). The PR description lists this deviation.
- Repository layer: none, no data access.
- Migrations: none.
- Registration (`backend/app/main.py`): add `from app.routers.server_time import router as server_time_router` between the `notes` and `version` router imports, and `app.include_router(server_time_router)` after `app.include_router(health_router)`. Update the module docstring sentence listing which feature registers which router to add "FEAT-1 the server time router". No change to the CORS middleware or the lifespan: the endpoint needs no database and must answer with `DATABASE_URL` unset, as the version endpoint does.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no path, query or body parameters.
- Response: 200, `application/json`, schema `ServerTimeResponse`:

```json
{"now": "2026-12-03T16:29:54.123456+00:00", "timezone": "UTC"}
```

  `now` is ISO 8601, always UTC, always ending in `+00:00` (never `Z`, never naive); fractional seconds present when the clock has them (Python `isoformat()` omits `.ffffff` only when microseconds are exactly 0). `timezone` is always the string `"UTC"`. A non-GET method on `/api/time` returns 405.

## Technology Selection
- Clock reading: chose the standard library `datetime.now(timezone.utc)` over any time library (e.g. `pendulum`, `arrow`), because the stdlib returns an aware UTC datetime directly and nothing else is needed.
- Naive-value guard: chose Pydantic's built-in `AwareDatetime` (installed, pydantic 2.13.4 in `backend/uv.lock`) over a hand-written validator, because the installed type already rejects naive datetimes.
- Offset pinning: chose a Pydantic `field_serializer` calling stdlib `isoformat()` over a custom JSON encoder or a string-typed `now` field, because Pydantic's default writes `Z` and the serializer is the smallest installed hook that emits `+00:00` while keeping `now` typed as a datetime.
- `timezone` field: chose `typing.Literal["UTC"]` (stdlib) over an `Enum` class, because one fixed value needs no enum.
- Router and schema modules: no stdlib call, native platform feature or installed dependency replaces a FastAPI router and a Pydantic model; they are built here on the installed FastAPI and Pydantic, mirroring `routers/version.py` and `schemas/version.py`.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` Pydantic schema (`now: AwareDatetime` serialised with `+00:00`, `timezone: Literal["UTC"]`).
- [B] backend/app/routers/server_time.py: `GET /api/time` router, reads the clock per request, no service module.
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema (shape, `+00:00` suffix, non-UTC aware input converted, naive input rejected) and the router function (per-request freshness with a stubbed clock).
- [B] backend/tests/integration/test_server_time_integration.py: integration tests over the real HTTP cycle (200 and shape, `+00:00` suffix and UTC parse, freshness across two calls a second apart, 405 on POST, answers with `DATABASE_URL` unset).
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per criterion plus one edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/FEAT-1/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` after `health_router`; docstring lists FEAT-1's registration.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is among the app's custom routes.

No lockfile entry: no dependency manifest changes. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the schema's serialisation and validation rules, and the router function's per-request clock read with a stubbed `datetime` (no HTTP, no database), plus the app factory registration.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_unit.py`; registration test added to the existing `test_main_unit.py`)
- Integration tests: the full HTTP request/response cycle of `GET /api/time` through the shared session `client` fixture in `backend/tests/conftest.py` (happy path, error case 405, no database required). The freshness test sleeps 1 second between two requests, matching the criterion's "a second apart" literally.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. The project's E2E tier is ENABLED, but no criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, fourth question, asked per criterion below), and an E2E that calls the API directly is a router integration test (`testing_standards.md` Section 5). No spec file is produced.
  - Directory: e2e/tests/
  - File: none (would be `FEAT-1_server_time_endpoint.spec.ts`)
- UAT scenarios: one Gherkin scenario per criterion plus one edge case (POST returns 405), phrased as API observations.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_answers_when_database_url_is_unset`, `test_post_time_returns_405_method_not_allowed` | Verifying it needs no navigation or interaction: it is a router response over HTTP. |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Unit and Integration | `test_get_server_time_reads_clock_on_every_call`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_converts_non_utc_aware_value_to_utc`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_now_differs_between_calls_a_second_apart` | Verifying it needs no navigation or interaction: it is a schema serialisation rule and a per-request router behaviour. |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_server_time_returns_server_time_response_instance` | Verifying it needs no navigation or interaction: it is a property of the router's return type and the schema module. |
| 4 | Unit and integration tests cover shape, offset and freshness | Unit and Integration | `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_server_time_reads_clock_on_every_call`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_get_time_now_ends_with_plus_zero_offset`, `test_get_time_now_differs_between_calls_a_second_apart`, `test_create_app_registers_time_route` | Verifying it needs no navigation or interaction: the criterion is about the test suite itself, satisfied by the unit and integration tests named here. |

Test intent, for the builder:
`test_server_time_response_serialises_now_with_plus_zero_offset`: build from `datetime(2026, 12, 3, 16, 0, 0, tzinfo=timezone.utc)`, `model_dump(mode="json")` equals `{"now": "2026-12-03T16:00:00+00:00", "timezone": "UTC"}`; assert the suffix is `+00:00` and not `Z`.
`test_server_time_response_converts_non_utc_aware_value_to_utc`: input `2026-12-03T18:00:00+02:00` serialises to `2026-12-03T16:00:00+00:00`.
`test_server_time_response_rejects_naive_datetime`: `ServerTimeResponse(now=datetime(2026, 12, 3, 16, 0, 0))` raises `pydantic.ValidationError`.
`test_get_server_time_reads_clock_on_every_call`: stub the router module's `datetime` so `now(tz)` returns 16:00:00 then 16:00:01 UTC; two calls to `get_server_time()` return those two distinct values in order (deterministic freshness).
`test_get_server_time_returns_server_time_response_instance`: the handler's return is a `ServerTimeResponse`, not a dict.
`test_get_time_returns_200_with_now_and_utc_timezone`: status 200, body keys exactly `{"now", "timezone"}`, `timezone == "UTC"`, `datetime.fromisoformat(now)` has `utcoffset() == timedelta(0)`.
`test_get_time_now_ends_with_plus_zero_offset`: body `now` ends with `+00:00`.
`test_get_time_now_differs_between_calls_a_second_apart`: two GETs with `time.sleep(1)` between; second parsed `now` is later than the first by at least 1 second.
`test_get_time_answers_when_database_url_is_unset`: `monkeypatch.delenv("DATABASE_URL")`, fresh `create_app()` in a `TestClient`, 200.
`test_post_time_returns_405_method_not_allowed`: POST returns 405.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone: "UTC"` | covered at Integration, see Criterion coverage | Given the backend is running When a client sends GET /api/time Then the status is 200 and the body has exactly `now` and `timezone` with `timezone` equal to "UTC" |
| 2 | `now` per request, UTC, explicit offset, never naive | covered at Unit and Integration, see Criterion coverage | Given the backend is running When a client sends GET /api/time twice one second apart Then both `now` values end in "+00:00" and the second is at least one second later |
| 3 | Body defined by a Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the backend is running When a reviewer opens /docs Then GET /api/time documents the `ServerTimeResponse` schema |
| 4 | Unit and integration tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the backend test suite When the server time unit and integration test files are run Then the run passes |

## Manual verification plan
<!-- No criterion has a UI: the endpoint has no frontend consumer. Each block below is the observable check through the API, a browser address bar, the OpenAPI docs page, or the test runner. -->
### Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`
Prerequisites: the backend is running locally from the repo root (`uv run --directory backend uvicorn app.main:app --port 8000`); no database is needed.
1. In a terminal, run `curl -s -i http://localhost:8000/api/time` → the status line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`.
2. Read the body printed by step 1 → it is one JSON object with exactly two keys, `now` and `timezone`, and `timezone` is the string `UTC`.
3. Open `http://localhost:8000/api/time` in a browser address bar → the same two-key JSON object is shown.

### Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive
Prerequisites: the backend is running as in Criterion 1.
1. Run `curl -s http://localhost:8000/api/time`, wait about one second, and run it again → two bodies are printed.
2. Compare the two `now` values → the second is about one second later than the first; they are not equal.
3. Look at the end of each `now` value → each ends in `+00:00` exactly (not `Z`, and not a bare time with no offset).
4. Compare the hour in `now` with the current UTC time from `date -u` → they match (the value is UTC, not the machine's local time).

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the backend is running as in Criterion 1.
1. Open `http://localhost:8000/docs` in a browser → the Swagger page lists `GET /api/time` under the `time` tag.
2. Expand `GET /api/time` and look at the 200 response → its schema is named `ServerTimeResponse`, with `now` as a date-time string and `timezone` as a string.
3. Open `backend/app/schemas/server_time.py` in the editor → it defines `class ServerTimeResponse(BaseModel)`, and `backend/app/routers/server_time.py` returns a `ServerTimeResponse`, never a dict literal.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: dependencies installed (`uv sync --directory backend`); no database needed.
1. From the repo root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test and the command exits 0.
2. Open `backend/tests/unit/test_server_time_unit.py` → it contains `test_server_time_response_serialises_now_with_plus_zero_offset` and `test_get_server_time_reads_clock_on_every_call`.
3. Open `backend/tests/integration/test_server_time_integration.py` → it contains `test_get_time_now_ends_with_plus_zero_offset` and `test_get_time_now_differs_between_calls_a_second_apart`.
