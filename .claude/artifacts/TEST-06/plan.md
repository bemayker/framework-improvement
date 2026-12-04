# Implementation Plan, TEST-06: Echo endpoint

## Feature
> A small backend feature for the assisted lifecycle (Arm C of measured run 2). Deliberately narrow: one router, one schema, its tests.
>
> ## What
>
> `GET /api/echo?msg={text}` returns the text it was given, so a caller can prove the API is reachable and that query-string handling works end to end.
>
> ## Acceptance criteria
>
> 1. `GET /api/echo?msg=hello` returns **200** with body `{"echo": "hello"}`.
> 2. `GET /api/echo` with no `msg` returns **422**, the framework's standard validation response, rather than a 500 or an empty 200.
> 3. `msg` longer than 200 characters returns **422**. The bound is stated in the schema, not enforced by a hand-rolled check in the handler.
> 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
>
> ## Notes
>
> Follows the shape TEST-02 established: a router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. It touches `main.py`'s router registration, so it must not run concurrently with another item that does the same.

## Acceptance Criteria
- [ ] 1. `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`.
- [ ] 2. `GET /api/echo` with no `msg` returns 422, the framework's standard validation response, rather than a 500 or an empty 200.
- [ ] 3. `msg` longer than 200 characters returns 422. The bound is stated in the schema, not enforced by a hand-rolled check in the handler.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.

## Re-Plan Feedback
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: checked the precondition against this branch, which was created from current origin/main (b496130b). The echo feature is ABSENT on main: there is no `backend/app/routers/echo.py`, no `backend/app/schemas/echo.py`, no echo test, `backend/app/main.py` registers only the version, notes and health routers, and a case-insensitive search for "echo" across `backend/app`, `backend/tests` and `e2e` finds only an unrelated docstring in `test_notes_integration.py`. The revert precondition therefore holds and this plan builds the feature from nothing.
- Comment (tracker): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. ..." → Addressed by: criterion 3 is planned as written (422). The plan also adopts the mechanism this comment names: the bound is declared with `Query(max_length=ECHO_MSG_MAX_LENGTH)`, where the constant lives in `backend/app/schemas/echo.py`, so FastAPI's own validation rejects it and the handler has no length check. Its remark that "the code on feature/TEST-06-echo-endpoint already satisfies it" is stale: that code was reverted (see the newest comment), so nothing on this branch is reused.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because the newer comment above explicitly retracts it as a measured-run probe and restates criterion 3 (422). Newest first wins, so no 400 handler and no custom error body are planned.
- Assumption (planner): "The bound is stated in the schema" is read as a declarative constraint owned by the schema module and enforced by FastAPI's request validation, not by handler code. The 200 limit is one named constant in `backend/app/schemas/echo.py`, consumed by the router's `Query(max_length=...)`, which also publishes `maxLength: 200` in the OpenAPI schema. A Pydantic query-parameter model would also satisfy the criterion; it was not chosen because the stakeholder's retraction comment names `Query(max_length=...)` and it is the smaller change.
- Assumption (planner): an empty `msg` (`/api/echo?msg=`) is not covered by any criterion, so no minimum length is added; it returns 200 with `{"echo": ""}`. Adding `min_length` would be gold plating.
- Assumption (planner): exactly 200 characters is accepted (200 with the text echoed); only "longer than 200" is rejected, per criterion 3's wording.

## Plan Overview
Backend only. One new read-only endpoint, `GET /api/echo`, following the version router's shape (`backend/app/routers/version.py`): a router under `backend/app/routers/echo.py` with prefix `/api`, a response schema `EchoResponse` plus the `ECHO_MSG_MAX_LENGTH = 200` constant in `backend/app/schemas/echo.py`, and one `include_router` line in `backend/app/main.py`. No service, repository, model or migration: echoing a value has no business logic and no persistence, so the Router to Service to Repository layering of `coding_standards.md` Section 2.2 collapses to the router plus its schema (that section scopes the pattern to backends with data persistence, and CLAUDE.md Architecture Notes say to keep every feature as small as possible). Validation (required `msg`, max 200 characters) is declarative, so FastAPI returns its standard 422 body for both failures. No frontend, no external API, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`, returns the given text wrapped in `EchoResponse`.
- Router: `backend/app/routers/echo.py`, `router = APIRouter(prefix="/api", tags=["echo"])`, handler `get_echo(msg: Annotated[str, Query(max_length=ECHO_MSG_MAX_LENGTH)]) -> EchoResponse` declared with `response_model=EchoResponse`, returning `EchoResponse(echo=msg)`. `msg` has no default, so a missing parameter is a 422 from FastAPI's validation (criterion 2). No `if len(msg) > ...` in the handler (criterion 3).
- Schema: `backend/app/schemas/echo.py` holds `ECHO_MSG_MAX_LENGTH = 200` and `class EchoResponse(BaseModel): echo: str` (criterion 4), matching the one-field style of `backend/app/schemas/version.py`.
- Registration: `backend/app/main.py` imports `router as echo_router` from `app.routers.echo` and adds `app.include_router(echo_router)` after the existing three; the module docstring gains one sentence naming TEST-06. No other change to `create_app()` or the lifespan. CORS is untouched: the endpoint is GET, already in `allow_methods`.
- Service layer: none (no business logic; see Plan Overview).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg`, string, required, at most 200 characters. No body.
- Response 200: `EchoResponse`, e.g. `{"echo": "hello"}` for `?msg=hello`.
- Response 422 (missing `msg`): FastAPI's standard validation body, e.g. `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}`.
- Response 422 (`msg` over 200 characters): FastAPI's standard validation body, e.g. `{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "input": "...", "ctx": {"max_length": 200}}]}`.
- Tests assert the status code, `detail[0].type` and `detail[0].loc`, never the full human-readable message text.

## Technology Selection
- Echo router (`backend/app/routers/echo.py`): chose FastAPI's `APIRouter` and `Query`, already installed (fastapi 0.139.2 in `backend/uv.lock`), over any new dependency; no stdlib call serves HTTP routing here.
- Length bound and required-parameter check: chose FastAPI/Pydantic declarative validation (`Query(max_length=...)`, no default) over a hand-written `len()` check and a custom 400 handler, because the installed framework already produces the standard 422 the criteria require and criterion 3 forbids a handler check.
- `EchoResponse` schema (`backend/app/schemas/echo.py`): chose a Pydantic `BaseModel`, already installed, over a stdlib `dataclass` or `TypedDict`, because criterion 4 requires a Pydantic schema and the project's existing schemas use it.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH = 200` and the `EchoResponse` Pydantic model (`echo: str`).
- [B] backend/app/routers/echo.py: `GET /api/echo` router, `msg` declared as `Query(max_length=ECHO_MSG_MAX_LENGTH)` with no default, `response_model=EchoResponse`.
- [B] backend/tests/unit/test_echo_unit.py: unit tests for the `EchoResponse` schema and the handler function called directly.
- [B] backend/tests/integration/test_echo_integration.py: router tests through the full HTTP cycle (200, missing-param 422, over-length 422, 200-character boundary, OpenAPI response model).
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the 200-character boundary edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan below.
- [G] .claude/artifacts/TEST-06/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import the echo router and register it with `app.include_router(echo_router)`; one docstring sentence naming TEST-06.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, asserting `/api/echo` is among the app's custom routes.

No dependency is added or changed, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is touched. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: this feature changes no project structure, run configuration, dependency or test infrastructure, and neither document lists individual endpoints. No E2E spec is produced: no criterion involves UI navigation or interaction (see Criterion coverage).

## Testing Strategy
- Unit tests: `EchoResponse` serializes to exactly `{"echo": ...}`; `get_echo` called directly returns an `EchoResponse` (not a dict); the app factory registers `/api/echo`. No database, no HTTP client.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_echo_unit.py`; the registration test joins the existing `test_main_unit.py`)
- Integration tests: the router through the real HTTP request/response cycle with the session-scoped `client` fixture from `backend/tests/conftest.py`: happy path 200, missing `msg` 422, 201-character `msg` 422, exactly 200 characters 200, and the OpenAPI document showing `EchoResponse` as the 200 response model and `maxLength` 200 on `msg`. No database fixture is needed: the endpoint touches no data.
  - Directory: backend/tests/integration/
- E2E tests: none for this feature. The E2E toggle is ENABLED, but no acceptance criterion requires navigation or interaction through the UI (the endpoint has no frontend), so per `testing_standards.md` Section 6, asked per criterion, every criterion is covered at integration or unit level instead.
  - Directory: e2e/tests/
  - File: none (would have been `TEST-06_echo_endpoint.spec.ts`)
- UAT scenarios: one Gherkin scenario per acceptance criterion plus the 200-character boundary edge case, written against the HTTP API in the same style as `TEST-02_health_endpoint.feature`.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_msg_echoed`, `test_create_app_registers_echo_route` | verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422` | verifying it needs no navigation or interaction: it is FastAPI request validation on a router |
| 3 | `msg` longer than 200 characters returns 422; bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_openapi_declares_msg_max_length_200` | verifying it needs no navigation or interaction: it is a declarative validation rule observable over HTTP and in the OpenAPI document |
| 4 | The response body is defined by a Pydantic schema in `backend/app/schemas/` | Unit and Integration | `test_echo_response_serializes_to_echo_field`, `test_get_echo_returns_echo_response_instance`, `test_openapi_declares_echo_response_model` | verifying it needs no navigation or interaction: it is a schema and response-model contract (the OpenAPI test runs in the integration file) |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | Missing `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/echo` with no query string, Then the status is 422 and `detail[0].loc` is `["query", "msg"]` |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET `/api/echo` with a 201-character `msg`, Then the status is 422 and `detail[0].type` is `string_too_long`; and with exactly 200 characters the status is 200 |
| 4 | Response body defined by a Pydantic schema | covered at Unit, see Criterion coverage | Given the backend is running, When a client fetches `/openapi.json`, Then the 200 response of GET `/api/echo` references the `EchoResponse` schema |

## Manual verification plan
This feature has no UI, so every step is a request to the running backend from a terminal (curl) or a browser address bar. The backend is published on the host at http://localhost:8010 by `docker-compose.yml`.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
Prerequisites: the stack is running (`docker compose up -d --build` from the repo root) and http://localhost:8010/api/version answers 200.
1. In a terminal, run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Open `http://localhost:8010/api/echo?msg=hello` in a browser → the page shows the JSON `{"echo":"hello"}`.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: as for Criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (never 500, never 200).
2. Read the body → it is a `detail` list whose first entry has `"type":"missing"` and `"loc":["query","msg"]`.

### Criterion 3: `msg` longer than 200 characters returns 422
Prerequisites: as for Criterion 1.
1. Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(python3 -c 'print("a"*201)')"` (a `msg` of 201 letters `a`) → status 422, and the body's first `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}`.
2. Run the same command with `"a"*200` (exactly 200 characters) → status 200, and the body's `echo` value is the 200 letters sent.
3. Open `backend/app/routers/echo.py` → the handler body contains no length check; the bound appears only as `Query(max_length=ECHO_MSG_MAX_LENGTH)`, and `ECHO_MSG_MAX_LENGTH = 200` is defined in `backend/app/schemas/echo.py`.

### Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` → the 200 response shows the `EchoResponse` schema with one string field `echo`, and the `msg` parameter is marked required with max length 200.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with the field `echo: str`; `backend/app/routers/echo.py` returns `EchoResponse(echo=msg)`, not a dict.
3. Run `uv run --directory backend pytest tests/unit/test_echo_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
