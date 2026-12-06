# Implementation Plan, TEST-06: Echo endpoint

## Feature
> A small backend feature for the assisted lifecycle (Arm C of measured run 2). Deliberately narrow: one router, one schema, its tests.
>
> **What:** `GET /api/echo?msg={text}` returns the text it was given, so a caller can prove the API is reachable and that query-string handling works end to end.
>
> **Notes:** Follows the shape TEST-02 established: a router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. It touches `main.py`'s router registration, so it must not run concurrently with another item that does the same.

## Acceptance Criteria
- [ ] 1. `GET /api/echo?msg=hello` returns **200** with body `{"echo": "hello"}`.
- [ ] 2. `GET /api/echo` with no `msg` returns **422**, the framework's standard validation response, rather than a 500 or an empty 200.
- [ ] 3. `msg` longer than 200 characters returns **422**. The bound is stated in the schema, not enforced by a hand-rolled check in the handler.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.

## Re-Plan Feedback
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: verified before planning. On `feature/TEST-06-echo-endpoint` (branched from `origin/main` at 23557086) there is no `backend/app/routers/echo.py`, no `backend/app/schemas/echo.py`, no echo test file, and `backend/app/main.py` registers only the version, notes and health routers. The feature is absent from main, so the comment's precondition holds and this plan builds it from nothing.
- Comment (tracker, middle): "Retracting the previous comment ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. ... No action needed on this item. PR #23 remains correct against the description." → Addressed by: criterion 3 is planned exactly as the description states it (422, declarative bound). The retraction's `Query(max_length=...)` mechanism is adopted, with the limit held as a named constant in the echo schema module so the bound is stated once, in `backend/app/schemas/` (see Backend Plan). Its "no action needed" and "PR #23" lines are not acted on: they describe the state before the later reset comment, which supersedes them.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422." → Not acted on because the newer retraction comment withdraws it explicitly (a deliberate measured-run probe). No custom 400 handler, no `{"error": ...}` body.
- Assumption (no comment covers it): an empty `msg` (`/api/echo?msg=`) is present and within bounds, so it returns 200 with `{"echo": ""}`. No criterion asks for a minimum length, so none is added (no gold plating).
- Assumption: exactly 200 characters is accepted ("longer than 200" returns 422), so the bound is `max_length=200` inclusive.

## Plan Overview
One read-only backend endpoint, `GET /api/echo`, with a required query parameter `msg` bounded at 200 characters, returning a Pydantic `EchoResponse`. Layers touched: a new schema module, a new router module, one registration line in the app factory, plus unit and integration tests. No service or repository layer: the endpoint has no business logic and no data access (echoing the input is the entire behaviour), so an empty pass-through service would be the hasty abstraction `coding_standards.md` Section 1 warns against. No frontend, no database, no new dependency.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle (Design Reference mode NONE; this item renders no UI)

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`, returns the given text in an `EchoResponse`.
- Schema (`backend/app/schemas/echo.py`): `ECHO_MSG_MAX_LENGTH = 200` (module constant, the single statement of the bound) and `class EchoResponse(BaseModel): echo: str`. The router imports the constant; it is never repeated as a literal.
- Router (`backend/app/routers/echo.py`): `router = APIRouter(prefix="/api", tags=["echo"])`, same shape as `routers/version.py`. Handler `get_echo(msg: Annotated[str, Query(max_length=ECHO_MSG_MAX_LENGTH)]) -> EchoResponse` with `response_model=EchoResponse`, body `return EchoResponse(echo=msg)`. `msg` has no default, so FastAPI's request validation returns its standard 422 when it is missing (criterion 2) and when it exceeds the bound (criterion 3). The handler contains no `len()` check, no `if`, and no `HTTPException`.
- App factory (`backend/app/main.py`): import `router as echo_router` from `app.routers.echo` and add `app.include_router(echo_router)` after the existing three; update the module docstring's list of registered routers to name TEST-06. No middleware change: CORS already allows `GET`.
- Service layer: none (no business logic, see Plan Overview).
- Repository layer: none (no data access).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg`, string, required, maximum 200 characters. No body.
- Response 200: `{"echo": "hello"}` for `?msg=hello` (the `echo` field is `msg` verbatim).
- Response 422 (missing `msg`, or `msg` over 200 characters): FastAPI's standard validation body, `{"detail": [{"type": "missing" | "string_too_long", "loc": ["query", "msg"], "msg": "...", ...}]}`. Not customised.

## Technology Selection
- `msg` length bound: chose FastAPI's declarative `Query(max_length=...)` (installed dependency) over a hand-rolled length check in the handler, because criterion 3 requires the bound to be declared, and the declaration also publishes `maxLength` in the OpenAPI schema.
- Missing-`msg` 422: chose FastAPI's built-in required-parameter validation (installed dependency) over a custom check or exception handler; it already produces the framework's standard 422.
- `EchoResponse` schema: chose Pydantic `BaseModel` (installed dependency, the project's existing schema convention in `backend/app/schemas/`) over a bare dict, as criterion 4 requires.
- `backend/app/routers/echo.py`: no stdlib call, native platform feature or installed dependency replaces a route module; it is built here on the installed FastAPI `APIRouter`.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH = 200` and the `EchoResponse` Pydantic model (criteria 3 and 4).
- [B] backend/app/routers/echo.py: `GET /api/echo` with `msg` declared as `Query(max_length=ECHO_MSG_MAX_LENGTH)`, `response_model=EchoResponse` (criteria 1 to 4).
- [B] backend/tests/unit/test_echo_schema_unit.py: unit tests for `EchoResponse` serialization and the bound constant.
- [B] backend/tests/integration/test_echo_integration.py: router tests over the real HTTP cycle (200, missing 422, too-long 422, 200-character boundary, OpenAPI declares the bound).
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the 200-character edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/TEST-06/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import and `include_router` the echo router; docstring names TEST-06.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, asserting `/api/echo` is among the custom routes.

No lockfile changes: this item adds no dependency. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the item changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: `EchoResponse` serializes to exactly `{"echo": ...}` (happy path), keeps an empty string (edge case), rejects a non-string `echo` value with a `ValidationError` (error case), and `ECHO_MSG_MAX_LENGTH == 200`; plus the app factory registers `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_echo_schema_unit.py`; the registration test joins the existing `test_main_unit.py`)
- Integration tests: `GET /api/echo` over the full request/response cycle with the session `client` fixture from `backend/tests/conftest.py`; no database needed.
  - Directory: backend/tests/integration/ (`test_echo_integration.py`)
- E2E tests: none for this item. E2E Tests is ENABLED, but no criterion involves navigation or interaction through the UI: this item has no UI (`testing_standards.md` Section 6, fourth question asked per criterion, answered no for all four).
  - Directory: e2e/tests/ (no file for TEST-06)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus the exactly-200-characters edge case, exercising the endpoint by HTTP request.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_with_msg_returns_200_with_echoed_text` | verifying it needs no navigation or interaction: it is a router request/response behaviour, and the item has no UI |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422` | verifying it needs no navigation or interaction: it is request validation at the router |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_openapi_declares_msg_max_length_200` | verifying it needs no navigation or interaction: it is a declarative validation rule, checked at the router and in the published OpenAPI schema |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_echo_response_serializes_to_echo_key`, `test_echo_response_keeps_empty_string`, `test_echo_response_rejects_non_string_echo` | verifying it needs no navigation or interaction: it is the schema's own shape, plus criterion 1's integration test asserting the served body |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | Missing `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo` with no query string, Then the status is 422 and the detail names `msg` as missing |
| 3 | Over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo` with a 201-character `msg`, Then the status is 422; and with exactly 200 characters, Then the status is 200 |
| 4 | Body from a Pydantic schema | covered at Unit, see Criterion coverage | Given the API docs at `/docs`, When I open `GET /api/echo`, Then its 200 response names the `EchoResponse` schema with one string field `echo` |

## Manual verification plan
This item has no UI screen, so each block is run against the backend directly: in a browser address bar (which sends a GET) or with `curl` in a terminal. Prerequisites for every block: the app stack is up (`docker compose up -d` from the repo root) and the backend answers on `http://localhost:8010` (the handover may move it to a free port; use the port the handover reports).

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
Prerequisites: stack running as above.
1. In a terminal run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK`.
2. Read the body printed below the headers → it is exactly `{"echo":"hello"}`.
3. Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser → the page shows `{"echo":"hello world"}`, proving the query string is decoded end to end.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: stack running as above.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (not 500, not 200).
2. Read the body → a `detail` list with one entry whose `type` is `missing` and whose `loc` is `["query","msg"]`.

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
Prerequisites: stack running as above.
1. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` (a `msg` of 201 letters `a`) → the status line reads `HTTP/1.1 422 Unprocessable Entity`, and the body's `detail` entry has `type` `string_too_long` and `loc` `["query","msg"]`.
2. Run the same command with `{1..200}` (exactly 200 letters) → the status line reads `HTTP/1.1 200 OK` and the body's `echo` value is the 200 letters.
3. Open `http://localhost:8010/docs`, expand `GET /api/echo` → the `msg` parameter is marked required and shows a maximum length of 200, which is the declared bound.
4. Open `backend/app/routers/echo.py` → the handler body is a single `return EchoResponse(echo=msg)` with no length check, no `if` and no `HTTPException`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: stack running as above.
1. Open `http://localhost:8010/docs`, expand `GET /api/echo`, look at the 200 response → its schema is named `EchoResponse` with one string field `echo`.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with `echo: str`, and `backend/app/routers/echo.py` declares `response_model=EchoResponse` and returns an `EchoResponse`, not a dict.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the summary line reports no failed or errored test, and the command exits 0.
