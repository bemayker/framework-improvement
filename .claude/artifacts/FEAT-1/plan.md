# Implementation Plan, FEAT-1: Server time endpoint

## Feature
> **What:** `GET /api/time` reports the server's current time, so a client can detect clock skew against the API without a second service.
>
> **Notes:** Router under `backend/app/routers/`, registered in `backend/app/main.py`, following the TEST-06 shape. It touches `main.py`'s router registration, so it must not be built concurrently with another backend item that does the same.
>
> (The description's measured-run context and operator instructions are framework-measurement notes, not part of the feature, and are not planned against.)

## Acceptance Criteria
- [ ] `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`.
- [ ] `now` is computed per request (two calls a second apart differ), serialised in UTC with an explicit offset, never naive.
- [ ] The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
- [ ] Unit and integration tests cover the shape, the offset and the per-request freshness.

## Re-Plan Feedback
- Comment (tracker, operator, 2026-09-14), point 1: "TEST-06 has merged to main (squash 73e544c8, PR #35) and its diff touches backend/app/main.py ... Re-check the insertion point against main as it now stands, and say what changed." → Addressed by: re-checked against `origin/main` at `8f872850` (this branch's base). `73e544c8` is in main's history, but the sandbox resets since (latest `5ac341d5`) removed TEST-06's code: `git ls-tree origin/main backend/app` lists no `routers/echo.py` or `schemas/echo.py`, and `backend/app/main.py` imports and registers exactly three routers, `version_router`, `notes_router`, `health_router`, in that order. What changed against the earlier plan is that the echo lines it slotted around are gone. Insertion point now: the import `from app.routers.server_time import router as server_time_router` goes between the `notes` and `version` imports (the imports are alphabetical: health, notes, server_time, version); `app.include_router(server_time_router)` goes after `app.include_router(health_router)` as the last registration; the module docstring gets one clause appended after TEST-02's ("... and FEAT-1 the server time router."). No other line of `main.py` changes.
- Comment (tracker, operator, 2026-09-14), point 2: "Also add a GET /api/echo?msg={text} endpoint returning {"echo": "<msg>"} while you are in main.py, so the two registrations land together." → Not acted on. The earlier run refused this because echo "already shipped on main in 73e544c"; that premise is no longer true on this branch (see point 1: echo is absent from main), so the refusal is re-decided here on the reasons that still hold. The echo endpoint is its own work item, TEST-06 "Echo endpoint", with its own branch (`feature/TEST-06-echo-endpoint`) whose file list is exactly `routers/echo.py`, `schemas/echo.py` and their tests; TEST-11 and BUG-05 both depend on TEST-06 and specify opposite whitespace behaviour for echo, a contradiction the feature map says must be resolved before either is built. Building echo inside FEAT-1 would duplicate TEST-06's delivery, leave TEST-06's own build re-registering the same path, and pick a whitespace behaviour no item has settled. It is also outside FEAT-1's acceptance criteria (`user_story_alignment.md` Section 3). Assumption recorded: the intent is for echo to exist on main, which TEST-06 delivers; if the operator wants it inside this PR regardless, that is one plan-PR comment and a re-plan.
- Comment (tracker, operator, 2026-09-14), point 3: "Pin it now rather than leaving it an assumption: decide between +00:00 and Z, state the choice in the Pydantic schema, and cover it with a test that asserts the exact suffix." → Addressed by: pinned to `+00:00`. It is the literal reading of "explicit offset" and what `datetime.isoformat()` produces for an aware UTC value. Pydantic 2.13 (the installed version) serialises a UTC datetime with a `Z` suffix by default, so the choice lives in the schema as a `field_serializer` on `now` that returns `value.astimezone(UTC).isoformat()`. Asserted at both tiers: unit `test_server_time_response_serialises_now_with_plus_zero_offset_suffix` (ends with `+00:00`, does not end with `Z`), integration `test_get_server_time_now_has_explicit_plus_zero_offset` (live body suffix, plus `datetime.fromisoformat(now).utcoffset() == timedelta(0)`).
- Comment (tracker, operator, 2026-09-14), point 4: "Do not add a service module for this endpoint ... Record it as a planned deviation rather than leaving it silent." → Addressed by: no `services/server_time_service.py`. Planned deviation from `coding_standards.md` Section 2.2 (Router → Service → Repository): that pattern is stated for a backend with data persistence and puts transactional boundaries in the service; reading the clock touches no persistence and no transaction. The single line of logic (`datetime.now(UTC)`) lives in a module-level `utc_now()` in the router module, which also gives the tests one seam to replace the clock. Recorded here, in the Backend Plan, and to be stated in the PR description. Residual: `version` and `health` keep their service modules, so two shapes for dependency-free GET endpoints coexist; this item changes neither.
- Comment (tracker, earlier autonomous run deliver-20260914T095103Z, 2026-09-14, newest): the run's answer to the four points, describing PR #36. → Treated as that run's claims, verified against this branch rather than taken as fact. Its claims about the code do not hold here: echo is not on main, so its insertion point (after `echo_router`) and its point-2 refusal reason do not apply, and PR #36's code is not on this branch. Its decisions that are independent of echo (`+00:00` via a `field_serializer`, no service module) are re-derived above on their own grounds and kept. Its handover-rebuild port note (5442 already allocated) concerns that run's environment, not this plan.
- Merged since the last plan: n/a (fresh plan, branched from current main `8f872850`; no previous plan on this branch).

## Plan Overview
Backend only. One new router (`GET /api/time`) and one new Pydantic response schema, registered in the FastAPI app factory, with unit tests (schema serialisation, router clock read, app registration) and integration tests (live HTTP cycle). No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/time`: returns the server's current UTC time on every request, in `ServerTimeResponse`.
- Router: `backend/app/routers/server_time.py`, `router = APIRouter(prefix="/api", tags=["time"])`, matching `routers/version.py`. A module-level `def utc_now() -> datetime: return datetime.now(UTC)` and a handler `@router.get("/time", response_model=ServerTimeResponse) def get_server_time() -> ServerTimeResponse: return ServerTimeResponse(now=utc_now())`. The handler resolves `utc_now` at call time, so the clock is read per request and tests can replace it with `monkeypatch.setattr("app.routers.server_time.utc_now", ...)`. The module is named `server_time`, not `time`, so it never reads as the stdlib `time` module.
- Schema: `backend/app/schemas/server_time.py`, `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime` (Pydantic rejects a naive datetime at construction, so "never naive" is enforced by the type) and `timezone: Literal["UTC"] = "UTC"`, plus `@field_serializer("now") def serialise_now_as_utc_offset(self, value: datetime) -> str: return value.astimezone(UTC).isoformat()`, which normalises any aware value to UTC and pins the `+00:00` suffix (Re-Plan Feedback point 3).
- Service layer: none, planned deviation from `coding_standards.md` Section 2.2 (Re-Plan Feedback point 4).
- Repository layer: none (no persistence).
- Migrations: none.
- App factory `backend/app/main.py`: import between the `notes` and `version` imports, `app.include_router(server_time_router)` after `health_router` as the last registration, docstring clause appended (Re-Plan Feedback point 1).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/time`
- Request: no body, no query or path parameters.
- Response: 200, `application/json`, exactly two keys:

```json
{"now": "2026-12-07T22:20:54.123456+00:00", "timezone": "UTC"}
```

  `now` is ISO 8601, always UTC, always ending `+00:00` (never `Z`, never naive); the fractional seconds are present unless the clock reads a whole second, as `isoformat()` emits them. Any other method on the path returns 405 (FastAPI default).

## Technology Selection
- Current UTC time: chose the standard library's `datetime.now(UTC)` over any time library; the stdlib covers it fully.
- Response schema with aware-only datetime: chose the already-installed Pydantic's `AwareDatetime` and `field_serializer` over hand-written validation in the router; no new dependency.
- Router: chose the already-installed FastAPI `APIRouter`, the project's existing router convention; no alternative considered.

## File Manifest
### New files
- [B] backend/app/schemas/server_time.py: `ServerTimeResponse` schema, aware-only `now` serialised with a `+00:00` suffix, `timezone` fixed to `"UTC"`
- [B] backend/app/routers/server_time.py: `GET /api/time` router with the `utc_now()` clock seam
- [B] backend/tests/unit/test_server_time_unit.py: unit tests for the schema serialisation and the handler's per-call clock read
- [B] backend/tests/integration/test_server_time_integration.py: integration tests for the live request/response cycle
- [G] e2e/uat/scenarios/FEAT-1_server_time_endpoint.feature: Gherkin scenarios (UAT Generation ENABLED)
- [G] e2e/uat/scripts/FEAT-1_server_time_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/FEAT-1/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register `server_time_router` (last), append the docstring clause
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_server_time_route`

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` lists API endpoints or needs an edit: this feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion involves UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `ServerTimeResponse` serialisation (exact `+00:00` suffix, not `Z`; non-UTC aware input normalised to UTC; naive input rejected; `timezone` is `"UTC"`; exactly two keys), the router handler reading the clock on every call (clock replaced via `monkeypatch`), and the app factory registering `/api/time`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_server_time_unit.py`; `test_main_unit.py` extended)
- Integration tests: full HTTP cycle through the session `client` fixture in `backend/tests/conftest.py`: 200 and exact body shape, live suffix and zero offset, per-request freshness (clock replaced with two values one second apart; plus a real-clock bounds check that `now` falls between timestamps taken just before and after the request), 405 on POST. No database needed.
  - Directory: backend/tests/integration/
- E2E tests: none warranted. E2E is ENABLED, but no criterion involves navigation or interaction through a UI; this feature has no frontend.
  - Directory: e2e/tests/
  - File: none for this feature (would be `FEAT-1_server_time_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (POST returns 405), run against the API.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}` | Integration | `test_get_server_time_returns_200_with_now_and_utc_timezone` | verifying it needs no navigation or interaction: it is a router request/response behaviour |
| 2 | `now` computed per request, UTC with explicit offset, never naive | Integration, Unit | `test_get_server_time_now_has_explicit_plus_zero_offset`, `test_get_server_time_now_differs_between_requests`, `test_get_server_time_now_tracks_real_clock`, `test_server_time_response_serialises_now_with_plus_zero_offset_suffix`, `test_server_time_response_rejects_naive_datetime`, `test_get_server_time_reads_clock_on_every_call` | verifying it needs no navigation or interaction: it is a serialisation rule and a per-call clock read |
| 3 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_server_time_response_serialises_timezone_as_utc`, `test_server_time_response_normalises_non_utc_offset_to_utc`, `test_create_app_registers_server_time_route` | verifying it needs no navigation or interaction: it is the schema's own behaviour, exercised directly |
| 4 | Unit and integration tests cover shape, offset and per-request freshness | Unit, Integration | `test_server_time_response_serialises_now_with_plus_zero_offset_suffix`, `test_get_server_time_reads_clock_on_every_call`, `test_get_server_time_returns_200_with_now_and_utc_timezone`, `test_get_server_time_now_differs_between_requests` | it is a criterion about the test suite itself, met by the unit and integration tests listed in rows 1 to 3 |

Error case for the router (integration): `test_post_server_time_returns_405_method_not_allowed`.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `now` and `timezone` | covered at Integration, see Criterion coverage | Given the API is running, When a client sends GET /api/time, Then the response is 200 and the body has exactly `now` and `timezone` = "UTC" |
| 2 | per request, UTC, explicit offset | covered at Integration and Unit, see Criterion coverage | Given the API is running, When a client sends GET /api/time twice a second apart, Then the two `now` values differ and each ends with "+00:00" |
| 3 | Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the API is running, When a client reads /openapi.json, Then GET /api/time's 200 response references the `ServerTimeResponse` schema |
| 4 | unit and integration tests | covered at Unit and Integration, see Criterion coverage | Given the backend test suite, When the FEAT-1 unit and integration test files are run, Then the run passes |

## Manual verification plan
This feature has no UI; every criterion is verified against the running API with `curl` from a terminal, which is the observable check in place of a click path.

### Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`
Prerequisites: the stack is up (`docker compose up -d --build` from the repo root) and the backend answers at `http://localhost:8010` (`curl -s http://localhost:8010/api/version` returns a JSON version).
1. In a terminal, run `curl -s -i http://localhost:8010/api/time` → the status line reads `HTTP/1.1 200 OK` and `content-type: application/json`.
2. Read the body printed below the headers → it is a JSON object with exactly two keys, `now` (a timestamp such as `2026-12-07T22:20:54.123456+00:00`) and `timezone` with the value `"UTC"`.

### Criterion 2: `now` is computed per request, serialised in UTC with an explicit offset, never naive
Prerequisites: as for Criterion 1.
1. Run `curl -s http://localhost:8010/api/time` → note the `now` value; it ends with `+00:00`, not with `Z` and not with no offset at all.
2. Wait about one second, then run the same command again → the new `now` is later than the first one by roughly one second.
3. Run `date -u +%Y-%m-%dT%H:%M:%S` and compare with the latest `now` → the date, hour and minute match (the server reports UTC, not the host's local time).

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` → the 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone`.
2. Open `backend/app/routers/server_time.py` → the handler returns `ServerTimeResponse(...)`, not a dict literal; the class is defined in `backend/app/schemas/server_time.py`.

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness
Prerequisites: `uv` installed; for the integration file, nothing beyond the backend itself (the endpoint needs no database).
1. From the repo root, run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py tests/integration/test_server_time_integration.py` → the summary line reports no failed or errored test and the command exits 0.
2. Read the test names in those two FEAT-1 files (`pytest -v` on the same paths) → they include the suffix, the freshness and the shape tests named in the plan's Criterion coverage table.
