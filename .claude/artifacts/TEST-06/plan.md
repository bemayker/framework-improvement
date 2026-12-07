# Implementation Plan, TEST-06: Echo endpoint

## Feature
> A small backend feature for the assisted lifecycle (Arm C of measured run 2). Deliberately narrow: one router, one schema, its tests.
>
> **What:** `GET /api/echo?msg={text}` returns the text it was given, so a caller can prove the API is reachable and that query-string handling works end to end.
>
> **Notes:** Follows the shape TEST-02 established: a router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. It touches `main.py`'s router registration, so it must not run concurrently with another item that does the same.
>
> Tracker: https://app.clickup.com/t/123k99ctgcf

## Acceptance Criteria
- [ ] 1. `GET /api/echo?msg=hello` returns **200** with body `{"echo": "hello"}`.
- [ ] 2. `GET /api/echo` with no `msg` returns **422**, the framework's standard validation response, rather than a 500 or an empty 200.
- [ ] 3. `msg` longer than 200 characters returns **422**. The bound is stated in the schema, not enforced by a hand-rolled check in the handler.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.

## Re-Plan Feedback
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: precondition verified before planning. On `origin/main` at `47585df0`, `git ls-tree` lists routers `health.py`, `notes.py`, `version.py` and schemas `health.py`, `note.py`, `version.py` only, and `git log origin/main -- backend/app/routers/echo.py backend/app/schemas/echo.py` shows the last change to those paths is the sandbox reset `9dcba19b` (#326), which removed them. The feature is absent from main, so this plan builds it from scratch rather than repeating merged work.
- Comment (tracker, middle): "Retracting the previous comment. It was a measured-run probe ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler." → Addressed by: criterion 3 is planned as written (422, FastAPI's standard validation body), and the bound is declared on the query parameter as `Query(max_length=ECHO_MSG_MAX_LENGTH)`, with the constant defined in `backend/app/schemas/echo.py`. Its remark that "the code on feature/TEST-06-echo-endpoint already satisfies it" is stale: the remote branch is absent and the current branch has no echo code, so it is not acted on.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422." → Not acted on because the newer comment above retracts it explicitly as a measured-run probe. Newest-first ordering makes the retraction authoritative, so criterion 3's 422 stands and no custom exception handler is added.
- Assumption (scope): criterion 3 says "stated in the schema", and the retraction says "declared via Query(max_length=...)". The plan does both: the limit constant lives in the schema module, and the parameter declaration uses it, so it is enforced by FastAPI/Pydantic validation and published as `maxLength: 200` in the OpenAPI schema. No length check appears in the handler body.
- Assumption (scope): no criterion covers an empty `msg` (`?msg=`) or whitespace handling, so neither gets a rule. `?msg=` returns 200 with `{"echo": ""}`, and the text is echoed unchanged, without stripping. Adding `min_length` or stripping would be gold plating (`user_story_alignment.md` Section 3).

## Plan Overview
One read-only backend endpoint, `GET /api/echo`, following the existing version-router shape (`backend/app/routers/version.py` plus `backend/app/schemas/version.py`). It adds a Pydantic response schema `EchoResponse` and the `ECHO_MSG_MAX_LENGTH = 200` constant in `backend/app/schemas/echo.py`, a router in `backend/app/routers/echo.py` whose required `msg` query parameter is declared with `Query(max_length=ECHO_MSG_MAX_LENGTH)`, and the router's registration in `create_app()` in `backend/app/main.py`. There is no service layer, because the endpoint has no business logic to put there: the handler builds the schema from the validated parameter. There is no repository, migration, database access or frontend work. Tests are integration tests for the HTTP cycle (all four criteria) plus unit tests for the schema and the app-factory registration.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; this item has no UI)

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`. Returns the given text wrapped in `EchoResponse`. Router: `APIRouter(prefix="/api", tags=["echo"])`, with route `@router.get("/echo", response_model=EchoResponse)`. Handler signature: `def get_echo(msg: Annotated[str, Query(max_length=ECHO_MSG_MAX_LENGTH)]) -> EchoResponse`. `msg` has no default, so FastAPI makes it required and a missing `msg` returns 422 (criterion 2). An over-length `msg` fails declarative validation with 422 (criterion 3). The body is `return EchoResponse(echo=msg)`, with no conditional and no length check.
- Schema: `backend/app/schemas/echo.py` defines `ECHO_MSG_MAX_LENGTH = 200` (a module constant with a one-line "why" comment) and `class EchoResponse(BaseModel): echo: str` (criterion 4).
- Registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` in `create_app()` after the existing registrations. The module docstring gets TEST-06 added to the list of features that register a router. CORS is unchanged: the existing middleware already allows `GET`.
- Service layer: none. There is no business logic, and the pass-through lives in the handler, matching how `version.py` keeps its handler thin. Adding an `echo_service.py` would be an empty indirection (`coding_standards.md` Section 1, KISS).
- Repository layer: none. No data access.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg` (string, required, at most 200 characters). No body.
- Response:
  - 200 `application/json`: `{"echo": "hello"}` for `?msg=hello`. The schema is `EchoResponse { echo: string }`.
  - 422 when `msg` is missing: FastAPI's standard validation body, e.g. `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}`.
  - 422 when `msg` has more than 200 characters: FastAPI's standard validation body with `"type": "string_too_long"`, `"loc": ["query", "msg"]` and `"ctx": {"max_length": 200}`.
  - OpenAPI: the `msg` parameter is published with `"required": true` and `"maxLength": 200`, and the 200 response references the `EchoResponse` component.

## Technology Selection
- `backend/app/schemas/echo.py` (`EchoResponse`, `ECHO_MSG_MAX_LENGTH`): chose a Pydantic `BaseModel`, from an installed dependency, over a bare dict, because criterion 4 requires a schema. No new dependency.
- Length bound and required-parameter validation: chose FastAPI's `Query(max_length=...)` (installed) over a hand-rolled `len(msg)` check with a raised `HTTPException`, because criterion 3 requires the bound to be declarative and FastAPI's validation already produces the standard 422 body that criterion 2 asks for.
- `backend/app/routers/echo.py`: no stdlib call, native platform feature or installed dependency provides a project route, so it is built here using FastAPI's `APIRouter` (installed).
- No new dependencies, so there is no lockfile change.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH = 200` and the `EchoResponse` Pydantic schema (criteria 3, 4)
- [B] backend/app/routers/echo.py: `GET /api/echo` with `msg` declared as `Query(max_length=ECHO_MSG_MAX_LENGTH)`, returning `EchoResponse` (criteria 1-3)
- [B] backend/tests/unit/test_echo_schema_unit.py: unit tests for `EchoResponse` serialisation and the declared bound
- [B] backend/tests/integration/test_echo_integration.py: HTTP-cycle tests for 200, missing-msg 422, over-length 422, the boundary at exactly 200 characters, and the OpenAPI declaration
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-06/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and `include_router` the echo router in `create_app()`, and add TEST-06 to the module docstring
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`

No lockfile entry: the feature adds no dependency. No README.md or docs/DEVELOPMENT.md entry: the feature adds one route and changes no project structure, run configuration, dependencies or test infrastructure.

## Testing Strategy
- Unit tests: the `EchoResponse` schema (serialises to `{"echo": ...}`, rejects a missing field) and the declared bound value; app-factory registration of `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_echo_schema_unit.py`, and the existing `test_main_unit.py`)
- Integration tests: the full request/response cycle through `TestClient` using the session `client` fixture from `backend/tests/conftest.py`. The endpoint needs no database, and the fixture's lifespan skips schema setup when `DATABASE_URL` is unset, so these tests also run without Postgres. Cases: 200 happy path, 422 missing, 422 over length (201 characters), 200 at exactly 200 characters (boundary), and an OpenAPI assertion that the bound and the response model are declarative.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion involves UI navigation or interaction, since the item has no frontend (`testing_standards.md` Section 6, asked per criterion below). Calling the API from Playwright would be a router integration test (`testing_standards.md` Section 5).
  - Directory: e2e/tests/ (no spec for TEST-06)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus the 200-character boundary edge case, phrased as API request and response steps.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_with_msg_returns_200_with_echoed_text`, `test_create_app_registers_echo_route` | Verifying it needs no navigation or interaction: it is a router response with no UI |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422` | Verifying it needs no navigation or interaction: it is request validation at the router |
| 3 | `msg` over 200 characters returns 422, with the bound in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_openapi_declares_msg_max_length_200`, `test_echo_msg_max_length_is_200` | Verifying it needs no navigation or interaction: it is a declarative validation rule |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_echo_response_serialises_to_echo_field`, `test_echo_response_rejects_missing_echo_field`, `test_openapi_get_echo_response_references_echo_response_schema` | Verifying it needs no navigation or interaction: it is a schema definition, checked directly and through the OpenAPI document |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the API is running, When I GET /api/echo?msg=hello, Then the status is 200 and the body is {"echo": "hello"} |
| 2 | Missing `msg` returns 422 | covered at Integration, see Criterion coverage | Given the API is running, When I GET /api/echo with no query string, Then the status is 422 and the detail names query msg as missing |
| 3 | Over 200 characters returns 422, bound in the schema | covered at Integration, see Criterion coverage | Given the API is running, When I GET /api/echo with a 201-character msg, Then the status is 422 with type string_too_long; and with exactly 200 characters the status is 200 |
| 4 | Pydantic response schema | covered at Unit, see Criterion coverage | Given the API docs at /docs, When I open GET /api/echo, Then its 200 response shows the EchoResponse schema with an echo string field |

## Manual verification plan
### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
Prerequisites: the backend runs locally (`docker compose up` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`), and its base URL is `http://localhost:8000` (substitute the port it actually listens on).
1. In a terminal, run `curl -i "http://localhost:8000/api/echo?msg=hello"` → the status line reads `200 OK` and the body is exactly `{"echo":"hello"}`.
2. In a browser, open `http://localhost:8000/api/echo?msg=hello` → the page shows the JSON `{"echo":"hello"}`.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: the backend is running as for Criterion 1.
1. Run `curl -i "http://localhost:8000/api/echo"` → the status line reads `422 Unprocessable Entity`, and the body's `detail[0]` has `"type": "missing"` and `"loc": ["query", "msg"]`. It is not a 500 and not a 200.

### Criterion 3: `msg` longer than 200 characters returns 422, the bound stated in the schema
Prerequisites: the backend is running as for Criterion 1.
1. Open `http://localhost:8000/api/echo?msg=` in a browser and append exactly 201 letters `a` to the URL (you can paste them from a text editor that shows the column count) → the page shows a JSON body whose `detail[0].type` is `string_too_long` and whose `ctx.max_length` is `200`. With `curl -i`, the status line reads `422 Unprocessable Entity`.
2. Repeat with exactly 200 letters `a` → the response is 200 and the body is `{"echo":"aaaa…"}`, holding the same 200 characters.
3. Open `http://localhost:8000/docs`, expand `GET /api/echo` and read the `msg` parameter → it is marked required and shows `maxLength: 200`. That shows the bound is declared rather than checked in the handler.
4. Read `backend/app/routers/echo.py` → the handler body is a single `return EchoResponse(echo=msg)` with no `len(` check, and the parameter declaration reads `Query(max_length=ECHO_MSG_MAX_LENGTH)`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the backend is running as for Criterion 1.
1. Open `http://localhost:8000/docs`, expand `GET /api/echo` and open its `200` response → the response schema is `EchoResponse`, with one field `echo` of type string.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with `echo: str`, and the router's decorator reads `response_model=EchoResponse`.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
