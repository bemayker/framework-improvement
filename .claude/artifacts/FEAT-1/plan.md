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
> (The description's "How the measured run uses this item" block is operator instructions, explicitly "not part of the feature", and is not planned.)
>
> Tracker: ClickUp task 123k99ctzxk; branch `feature/FEAT-1-server-time-endpoint`; depends_on: TEST-01 (done); scaffold: no.

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`; the offset is pinned to the literal suffix `+00:00` (see Re-Plan Feedback, point 3).
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema, `ServerTimeResponse` in `backend/app/schemas/server_time.py`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
- Comment (tracker), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py — the same router-registration block FEAT-1 plans to edit. Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against the checkout, which is `origin/main` at `dc046b6a`. The premise is half true. `73e544c8 feat(TEST-06): Echo endpoint (#35)` is an ancestor of this branch, and its diff did add `from app.routers.echo import router as echo_router` and `app.include_router(echo_router)` to `create_app()`. But `9dcba19b chore: reset the sandbox after release run 0.3.443 T8 (#326)` later removed that code again: `backend/app/routers/echo.py`, `backend/app/schemas/echo.py` and `backend/tests/integration/test_echo_integration.py` do not exist on main, and no echo test is in `backend/tests/unit/test_main_unit.py`. What `backend/app/main.py` holds now: imports `health_router`, `notes_router`, `version_router` (lines 20 to 22, alphabetical), and `create_app()` registers `version_router`, `notes_router`, `health_router` in that order (lines 56 to 58) after the `CORSMiddleware` block, and the module docstring lists TEST-05, TEST-03 and TEST-02. So what changed relative to the comment's picture: nothing of TEST-06 is in the registration block, and there is no echo registration to sit beside. Insertion point, against main as it now stands: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (keeping the alphabetical order), and `app.include_router(server_time_router)` goes after `app.include_router(health_router)`, as the last line before `return app`. The docstring's per-feature list gains a FEAT-1 clause. No other line of `main.py` changes.
- Comment (tracker), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on, recorded as a scope decision (`user_story_alignment.md` Sections 3 and 4). Reasons: (a) the echo endpoint is its own work item, TEST-06 "Echo endpoint", with its own tracker task, branch `feature/TEST-06-echo-endpoint` and acceptance criteria (422 on a missing `msg`, a 200-character bound declared with `Query(max_length=...)`) that this one-line request does not carry; planning it here would either drop those criteria or import another item's scope into FEAT-1 untracked. (b) Two open items, TEST-11 (trim whitespace) and BUG-05 (keep whitespace), depend on TEST-06's echo endpoint and contradict each other; landing echo under FEAT-1 would make FEAT-1 the owner of that unresolved behaviour. (c) The premise "so the two registrations land together" assumed the echo registration was already beside FEAT-1's in `main.py`; point 1 shows it is not. The comment adds scope rather than correcting the description, so the newest-comment-wins rule does not reach it. Assumption made instead of blocking: the echo endpoint is delivered by TEST-06's own lifecycle. The plan PR's human reviewer can overrule this; if so, the right shape is a re-plan that adds TEST-06's criteria and test ids explicitly, not a bare route.
- Comment (tracker), point 3: "The acceptance criterion says "ISO 8601 UTC with explicit offset" without spelling the offset. Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: the offset is pinned to `+00:00`. Reasons: the criterion asks for an "explicit offset", and `+00:00` is the numeric offset form, whereas `Z` is a zone designator; it is also exactly what the standard library's `datetime.isoformat()` produces for a UTC-aware value. This is a deliberate choice against the installed default: pydantic 2.13.4 serialises a UTC `AwareDatetime` as `...Z` (verified in this checkout: `{"now":"2026-11-30T12:00:00Z"}`), so the schema carries a `field_serializer` that emits `value.astimezone(timezone.utc).isoformat()`, and the choice is stated in the schema itself (the `NOW_UTC_OFFSET_SUFFIX = "+00:00"` constant, the class docstring and the field description). Covered by `test_server_time_response_serializes_now_with_plus_zero_offset_suffix` (unit) and `test_get_time_now_ends_with_plus_zero_offset_suffix` (integration), both asserting `endswith("+00:00")` and not `endswith("Z")`.
- Comment (tracker), point 4: "Do not add a service module for this endpoint. Follow the decision taken on TEST-06: coding_standards.md Section 2.2's Router -> Service -> Repository pattern is scoped to business logic and transactional boundaries, and reading a clock is neither. Record it as a planned deviation rather than leaving it silent." → Addressed by: no `backend/app/services/server_time_service.py` is created, recorded as a planned deviation in Plan Overview below. Premise verified: TEST-06's plan (as merged in `73e544c8`, `.claude/artifacts/TEST-06/plan.md`) recorded exactly this deviation for its echo router, and `coding_standards.md` Section 2.2 places business logic and transactional boundaries in the Service layer. Note that the TEST-06 precedent now lives only in git history: its code and plan were removed by the `9dcba19b` reset. The living local precedent is mixed: `routers/version.py` and `routers/health.py` both call a service, because each has logic to hold (version resolution, a database probe).
- Merged since the last plan: n/a (fresh plan, branched from current main `dc046b6a`; no earlier plan on this branch to reconcile).

## Plan Overview
Backend-only feature. Add `GET /api/time` as one router (`backend/app/routers/server_time.py`) and one response schema (`backend/app/schemas/server_time.py`), registered in `create_app()` in `backend/app/main.py` exactly as the version, notes and health routers are. The router reads the clock once per request through a module-level `utc_now()` helper (`datetime.now(timezone.utc)`) and returns `ServerTimeResponse(now=utc_now())`. The schema types `now` as pydantic's `AwareDatetime` (a naive datetime is a validation error), normalises it to UTC and serialises it with the explicit `+00:00` offset; `timezone` is `Literal["UTC"]` with default `"UTC"`. No frontend work, no service or repository module, no database access, no migration, no new dependency. File names follow `server_time`, the name the feature map's rows for the downstream BUG-01 and the neighbour TEST-09 already use for this router.

Planned deviation from `coding_standards.md` Section 2.2 (tracker comment, point 4): no service module. Section 2.2's Router to Service to Repository pattern places business logic and transactional boundaries in the Service; reading the system clock and wrapping it in a response model is neither, and a `server_time_service.py` would be a one-line pass-through with nothing of its own to test. The router still carries no business logic, which is the Section 2.2 rule that binds here. The one helper, `utc_now()`, stays in the router module so the integration tests can substitute the clock (`monkeypatch.setattr` on `app.routers.server_time.utc_now`) without a new module.

Recorded assumptions (`user_story_alignment.md` Section 4):
- Sub-second precision is kept: `now` carries microseconds when the clock has them (`2026-11-30T12:47:11.123456+00:00`), which is valid ISO 8601 and makes two calls a second apart trivially distinct. No truncation is planned.
- The endpoint needs no database and must answer with `DATABASE_URL` unset, as `/api/version` does.
- No caching headers are added. The downstream BUG-01 ("Server time is served stale from the edge cache") owns cache behaviour; adding `Cache-Control` here would be BUG-01's scope.
- Any other method on the path answers 405, FastAPI's default.

## Frontend Plan
No frontend changes required. (No acceptance criterion renders the endpoint, and Design Reference mode is NONE, so the design reference notes line has nothing to apply to.)

## Backend Plan
- Endpoints: `GET /api/time` in `backend/app/routers/server_time.py`, `router = APIRouter(prefix="/api", tags=["time"])`, matching `routers/version.py`. Handler `def get_time() -> ServerTimeResponse`, decorated `@router.get("/time", response_model=ServerTimeResponse)`, body `return ServerTimeResponse(now=utc_now())`. Module-level `def utc_now() -> datetime: return datetime.now(timezone.utc)`, looked up at call time so a test can substitute it.
- Service layer: none (planned deviation, see Plan Overview).
- Repository layer: none. No data access.
- Migrations: none.
- Schema module: `backend/app/schemas/server_time.py` holds `NOW_UTC_OFFSET_SUFFIX: str = "+00:00"` (module constant, the one source the tests import) and `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime = Field(description="Server time in UTC, ISO 8601 with the explicit offset +00:00, never Z and never naive.")` and `timezone: Literal["UTC"] = "UTC"`, plus `@field_serializer("now")` returning `value.astimezone(timezone.utc).isoformat()`. The class docstring states the `+00:00` choice and why (`Z` is pydantic's default and was rejected). `astimezone` makes an aware non-UTC input (for example `+02:00`) serialise as the same instant in UTC.
- App factory: `backend/app/main.py` gains the import between the `notes` and `version` imports and `app.include_router(server_time_router)` after `app.include_router(health_router)`; the module docstring's per-feature router list gains FEAT-1. Nothing else changes.
- Logging: nothing to log; there is no failure path of the application's own.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no parameters, no body.
- Response 200, defined by `ServerTimeResponse` in `backend/app/schemas/server_time.py` (`/openapi.json` references `#/components/schemas/ServerTimeResponse` for the 200 response of `GET /api/time`):

  ```json
  {"now": "2026-11-30T12:47:11.123456+00:00", "timezone": "UTC"}
  ```

  `now` always ends with `+00:00`, never `Z`, never without an offset; the microseconds part is present when the clock supplies it. `timezone` is always the string `UTC`.
- Any other method on the path: 405 (FastAPI default).

## Technology Selection
- Clock read (`utc_now()`): chose the standard library's `datetime.now(timezone.utc)` over a third-party time library (pendulum, arrow), because the stdlib returns an aware UTC datetime directly and nothing else is needed.
- Never-naive guarantee: chose pydantic's installed `AwareDatetime` type over a hand-written `tzinfo is None` check, because the installed pydantic rejects a naive value as a validation error declaratively.
- `+00:00` serialisation: chose a pydantic `field_serializer` calling the stdlib `datetime.isoformat()` over pydantic's default JSON datetime serialisation, because the default emits `Z` (verified on pydantic 2.13.4) and tracker comment point 3 pins `+00:00`.
- `timezone` field: chose the stdlib `typing.Literal["UTC"]` over a free `str`, because it makes the fixed value part of the schema and the OpenAPI output.
- Response schema: chose a pydantic `BaseModel` (`ServerTimeResponse`, pydantic ships with the installed FastAPI and every file in `app/schemas/` uses it) over a bare dict, which criterion 3 forbids.
- Service module: chose to build the response in the router over a net-new `services/server_time_service.py`, because there is no business logic or transaction for it to own (planned Section 2.2 deviation, tracker comment point 4).
- No net-new dependency is added by this feature, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `NOW_UTC_OFFSET_SUFFIX = "+00:00"` and the `ServerTimeResponse` schema (`now: AwareDatetime` serialised in UTC with `+00:00`, `timezone: Literal["UTC"]`), with the offset choice stated in its docstring and field description.
- [B] backend/app/routers/server_time.py: `GET /api/time` router and the module-level `utc_now()` clock helper; returns `ServerTimeResponse(now=utc_now())`.
- [B] backend/tests/unit/test_server_time_unit.py: schema and clock-helper unit tests (shape, `+00:00` suffix, naive rejected, non-UTC aware normalised, `utc_now()` aware UTC).
- [B] backend/tests/integration/test_server_time_integration.py: full HTTP cycle tests (shape, suffix, per-request freshness with the real clock and with a substituted clock a second apart, OpenAPI component, 405 on POST, answers with `DATABASE_URL` unset).
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios, one per acceptance criterion plus an edge case (a naive or `Z` value never appears).
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script, expanded from `## Manual verification plan` below.
- [G] .claude/artifacts/FEAT-1/uat_script.md: the artifact copy of the manual script that build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import `server_time_router` between the notes and version imports, add `app.include_router(server_time_router)` after the health registration, extend the module docstring with FEAT-1.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_time_route` asserting `/api/time` is in the app's custom route paths, following the version and health registration tests.

No dependency manifest changes, so no lockfile (`backend/uv.lock`) is touched: FastAPI and pydantic are already installed. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `ServerTimeResponse` and `utc_now()` in isolation, no HTTP and no database. Cases: shape and default `timezone` (happy path); `+00:00` suffix asserted exactly with `NOW_UTC_OFFSET_SUFFIX` and not `Z` (offset); an aware `+02:00` input serialises as the same instant in UTC (edge); a naive datetime raises `pydantic.ValidationError` (error); `timezone` other than `UTC` raises `ValidationError` (error); `utc_now()` returns a datetime whose `utcoffset()` is zero. Plus the app-factory registration test in the existing `test_main_unit.py`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_unit.py`; the registration test goes into the existing `test_main_unit.py`)
- Integration tests: the router through the full HTTP cycle with the session-scoped `client` fixture from `backend/tests/conftest.py`, never requesting the `database_url` or `db_connection` fixtures (the endpoint needs no database, as `test_version_integration.py` shows). Cases: 200 with exactly the keys `now` and `timezone` and `timezone == "UTC"`; `now` ends with `NOW_UTC_OFFSET_SUFFIX`, not `Z`, and `datetime.fromisoformat(now).utcoffset() == timedelta(0)`; per-request with the real clock (each value lies between a `datetime.now(timezone.utc)` read just before and just after its own request, so a value frozen at import or app creation fails, and the second call's value is not earlier than the first); two calls a second apart differ, by substituting `app.routers.server_time.utc_now` with `monkeypatch` to return two fixed instants exactly one second apart and asserting the two bodies carry those two instants and differ (no `sleep` in the suite); `/openapi.json` references `ServerTimeResponse` for the 200 response; POST answers 405; a fresh `create_app()` with `DATABASE_URL` deleted still answers 200.
  - Directory: backend/tests/integration/ (`test_server_time_integration.py`, per `test_{module}_integration.py`)
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI (asked per criterion below), so no `e2e/tests/FEAT-1_*.spec.ts` is produced.
  - Directory: e2e/tests/ (no file added)
  - File: none (would be `FEAT-1_server_time_endpoint.spec.ts` if warranted)
- UAT scenarios: one Gherkin scenario per acceptance criterion plus one edge-case scenario (the value never ends in `Z` and is never naive), phrased as HTTP requests and responses like `TEST-02_health_endpoint.feature`.
  - Directory: e2e/uat/scenarios/ (Gherkin), e2e/uat/scripts/ (manual script)

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_time_returns_200_with_now_and_timezone_utc`, `test_get_time_answers_when_database_url_is_unset`, `test_create_app_registers_time_route` | Verifying it needs no navigation or interaction: it is a router behaviour over the HTTP cycle, and no UI consumes the endpoint |
| 2 | `now` is per request, UTC with an explicit offset, never naive | Integration | `test_get_time_computes_now_per_request`, `test_get_time_two_calls_a_second_apart_differ`, `test_get_time_now_ends_with_plus_zero_offset_suffix`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`, `test_server_time_response_rejects_naive_datetime`, `test_server_time_response_normalizes_aware_non_utc_to_utc`, `test_utc_now_returns_aware_utc_datetime` | Verifying it needs no navigation or interaction: freshness is a router behaviour and the offset is a schema serialisation rule |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_names_server_time_response_for_get_time`, `test_server_time_response_has_now_and_timezone_fields`, `test_server_time_response_rejects_timezone_other_than_utc` | Verifying it needs no navigation or interaction: the OpenAPI component and the schema's fields are read without a browser |
| 4 | Unit and integration tests cover the shape, the offset and the per-request freshness | Unit | `test_server_time_response_has_now_and_timezone_fields`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`, `test_get_time_returns_200_with_now_and_timezone_utc`, `test_get_time_now_ends_with_plus_zero_offset_suffix`, `test_get_time_computes_now_per_request` | Verifying it needs no navigation or interaction: it is a statement about the unit and integration suites themselves, satisfied by these tests existing and passing in both tiers |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `now` and `timezone` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/time, Then the response is HTTP 200 with exactly the keys `now` and `timezone`, and `timezone` is `UTC` |
| 2 | `now` per request, UTC, explicit offset, never naive | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests GET /api/time twice about one second apart, Then the two `now` values differ, the second is later, and both end with `+00:00` |
| 3 | Response defined by a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a client reads GET /openapi.json, Then the 200 response of GET /api/time references the `ServerTimeResponse` component with the properties `now` and `timezone` |
| 4 | Unit and integration tests cover shape, offset, freshness | covered at Unit and Integration, see Criterion coverage | Given the backend test suites, When a developer runs the FEAT-1 unit and integration test files, Then the run passes |

## Manual verification plan
None of the criteria is verifiable through the application's own UI: no frontend consumes `GET /api/time`. The observable check is the HTTP response, read with `curl`, plus FastAPI's Swagger UI at `/docs` for criterion 3.

Shared prerequisites: Docker running; the stack up with `docker compose up -d --build` from the repository root; `docker compose ps` shows the `backend` service running; a terminal with `curl`; the backend is published on the host at `http://localhost:8010` (from `docker-compose.yml`).

### Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`
Prerequisites: the shared prerequisites above.
1. In a terminal, run `curl -i http://localhost:8010/api/time` → the first response line reads `HTTP/1.1 200 OK` and the headers include `content-type: application/json`.
2. Read the body → a JSON object with exactly two keys, for example `{"now":"2026-11-30T12:47:11.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC`.
3. Compare the `now` value with your own clock converted to UTC (`date -u` in the same terminal) → the two agree to within a few seconds.

### Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive
Prerequisites: the shared prerequisites above.
1. Run `curl -s http://localhost:8010/api/time` and note the `now` value → it ends with exactly `+00:00`; it does not end with `Z` and is never a bare date-time without an offset.
2. Wait about one second, then run the same command again → the new `now` value differs from the first and is about one second later.
3. Run `curl -i -X POST http://localhost:8010/api/time` → `HTTP/1.1 405 Method Not Allowed`, so only GET serves the time.

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the shared prerequisites above; a browser.
1. Open `http://localhost:8010/docs` → the Swagger UI lists `GET /api/time` under the `time` tag.
2. Expand `GET /api/time` and read its `200` response → the schema link names `ServerTimeResponse`.
3. Scroll to the `Schemas` section → `ServerTimeResponse` lists the properties `now` (string, date-time) and `timezone` (the constant `UTC`), and the `now` description states the `+00:00` offset.
4. Open `backend/app/schemas/server_time.py` in an editor → it defines `class ServerTimeResponse(BaseModel)` and `NOW_UTC_OFFSET_SUFFIX = "+00:00"`; open `backend/app/routers/server_time.py` → the handler returns `ServerTimeResponse(...)`, not a dict, and there is no `services/server_time_service.py` in the tree.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: the shared prerequisites above; `uv` installed; `DATABASE_URL` may be unset (these tests need no database).
1. From the repository root, run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
2. Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` → the run passes: no failed or errored test on the summary line, exit code 0, and no test in that file is reported as skipped.
3. Open both test files → there is a test asserting the response keys (shape), one asserting the exact `+00:00` suffix (offset), and one asserting that two calls a second apart differ (freshness).
