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
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: verified before planning that main does not hold the feature. On `origin/main` at `47a43027`, `git ls-tree` of `backend/app` lists no `routers/echo.py` and no `schemas/echo.py`, `backend/app/main.py` registers only the version, notes and health routers, and no tracked test under `backend/tests/` references echo. The only echo traces in the checkout are untracked `__pycache__/*echo*.pyc` bytecode left by earlier runs, which is not source and is not on main. The precondition holds, so this plan proceeds.
- Comment (tracker, middle): "Retracting the previous comment. It was a measured-run probe ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. ..." → Addressed by: criterion 3 is planned as 422, per the description and this retraction. The comment's `Query(max_length=...)` and the description's "stated in the schema" are reconciled rather than chosen between: the bound `max_length=200` is declared on a Pydantic query-parameter model `EchoQuery` in `backend/app/schemas/echo.py` and bound to the handler with `Annotated[EchoQuery, Query()]`, so it is a declarative `Query()` binding (no check in the handler body) and it lives in the schemas module. Its remark about "the code on feature/TEST-06-echo-endpoint" describes an earlier run's branch; that branch does not exist on the remote now, and this plan starts from current main.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. ..." → Not acted on because the newer comment above explicitly retracts it as a measured-run probe and restates criterion 3 as 422. Newest-first ordering makes the retraction authoritative.
- Merged since the last plan: n/a (fresh plan, branched from current main).

## Plan Overview
One read-only backend endpoint, `GET /api/echo`, with no database, no frontend and no external API. Three new production pieces follow the existing TEST-05 version slice: a schema module (`backend/app/schemas/echo.py`) holding the request query model `EchoQuery` (with the 200-character bound) and the response model `EchoResponse`, a router (`backend/app/routers/echo.py`) that returns `EchoResponse(echo=query.msg)`, and one `include_router` line in `backend/app/main.py`. Missing and over-long `msg` both fall to FastAPI's built-in request validation, which answers 422 with its standard `detail` body; the handler contains no validation code.

Key decisions:
- No service layer. Router to Service to Repository (`coding_standards/backend_frontend.md` Section 2.2) puts business logic in a service and query validation in schemas at the router; echoing an input back is no business logic, so a service module would be an empty pass-through the criteria do not ask for. The router stays free of logic: it constructs the response model from the validated query model and nothing else.
- Query-parameter model instead of a bare `Query(max_length=200)` in the router signature, so the bound is in `backend/app/schemas/` as criterion 3 says (see Re-Plan Feedback). FastAPI 0.139.2 (in `backend/uv.lock`) supports Pydantic models as query parameters, and the OpenAPI document still shows `msg` as a required query parameter with `maxLength: 200`.
- No minimum length. `GET /api/echo?msg=` (empty string) returns 200 with `{"echo": ""}`; the criteria bound only the maximum and the absence, and adding a minimum would be scope the item does not ask for. Recorded as an assumption.
- Boundary: exactly 200 characters is accepted (200), 201 is rejected (422), because the criterion says "longer than 200".

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo` with required query parameter `msg` (string, at most 200 characters). Returns 200 with `EchoResponse`. Registered on an `APIRouter(prefix="/api", tags=["echo"])`, the same shape as `backend/app/routers/version.py`, with `response_model=EchoResponse`.
- Schemas: `backend/app/schemas/echo.py` defines `ECHO_MSG_MAX_LENGTH = 200`, `class EchoQuery(BaseModel)` with `msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)` (required, no default), and `class EchoResponse(BaseModel)` with `echo: str`.
- Router: handler signature `def get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse`, body `return EchoResponse(echo=query.msg)`. No `if len(...)` check, no `HTTPException`, no custom exception handler.
- App factory: `backend/app/main.py` imports `router as echo_router` from `app.routers.echo` and calls `app.include_router(echo_router)` after the existing three; the module docstring gains one clause naming TEST-06's echo router, matching how it names the others.
- Service layer: none (see Plan Overview, Key decisions).
- Repository layer: none, the endpoint touches no database.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query string `msg` (required, string, 1 to 200 characters by intent, 0 to 200 accepted; see the empty-string assumption). No body.
- Response 200, `EchoResponse`:

```json
{"echo": "hello"}
```

- Response 422, FastAPI's standard validation body, missing `msg`:

```json
{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}
```

- Response 422, `msg` of 201 characters:

```json
{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "input": "aaa...", "ctx": {"max_length": 200}}]}
```

Tests assert the status code, `detail[0].type` and `detail[0].loc`; they do not assert the full error text, which belongs to Pydantic.

## Technology Selection
- Request validation for `msg` (presence and 200-character bound): chose a Pydantic `BaseModel` with `Field(max_length=...)` bound via FastAPI `Query()`, both already installed, over a hand-written length check in the handler, because the installed framework already enforces it declaratively and answers with the standard 422 body criterion 2 asks for.
- Response body model `EchoResponse`: chose a Pydantic `BaseModel` (installed with FastAPI) over a bare dict, as criterion 4 requires.
- `backend/app/routers/echo.py`: chose FastAPI's `APIRouter` (installed) over anything else; no stdlib or native alternative serves HTTP routes in this stack.
- No new dependency is added: `backend/pyproject.toml` and `backend/uv.lock` stay unchanged.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (required `msg`, `max_length=200`) and `EchoResponse` (`echo: str`)
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse` from the validated `EchoQuery`
- [B] backend/tests/unit/test_echo_schema_unit.py: unit tests for `EchoQuery` and `EchoResponse` validation and serialization
- [B] backend/tests/integration/test_echo_integration.py: router tests through the full HTTP cycle, plus OpenAPI assertions for the declared bound and response schema
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the 200-character edge case
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-06/uat_script.md: copy of the manual UAT script that build-feature writes alongside it

### Modified files
- [B] backend/app/main.py: import and register the echo router; docstring names TEST-06
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, following the existing per-route tests

No lockfile changes: no dependency is added or changed. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: this feature changes no project structure, run configuration, dependency or test infrastructure, only adds one endpoint in the existing layout.

## Testing Strategy
- Unit tests: `EchoQuery` accepts a 200-character `msg`, rejects a 201-character one and a missing one with a Pydantic `ValidationError`; `EchoResponse` serializes to `{"echo": ...}`; the app factory registers `/api/echo`. These are validation rules and wiring, isolated from HTTP.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (here `test_echo_schema_unit.py`, and the existing `test_main_unit.py`)
- Integration tests: the router through FastAPI's `TestClient` using the session-scoped `client` fixture in `backend/tests/conftest.py`: 200 happy path, 422 missing, 422 over 200, 200 at exactly 200, and the OpenAPI document showing `msg` with `maxLength: 200` and the 200 response referencing `EchoResponse`. No database fixture is needed: the endpoint touches no database, and the app lifespan already skips schema initialisation when `DATABASE_URL` is unset.
  - Directory: backend/tests/integration/
  - Naming: test_{module}_integration.py (here `test_echo_integration.py`)
- E2E tests: none for this feature. E2E is ENABLED in `CLAUDE.md`, but no criterion involves navigation or interaction through the UI (`testing_standards.md` Section 6, asked per criterion below); every criterion is an HTTP contract, which is a router integration test, and an E2E spec calling the API directly is the anti-pattern `testing_standards.md` Section 5 names. No spec file is produced.
  - Directory: e2e/tests/ (unused for this feature)
  - File: none
- UAT scenarios: one Gherkin scenario per criterion plus the exactly-200-characters edge case, phrased against the API.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_echoed_msg`, `test_echo_response_serializes_echo_field` | Verifying it needs no navigation or interaction: it is an HTTP request/response contract of a router. |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422`, `test_echo_query_rejects_missing_msg` | Verifying it needs no navigation or interaction: it is request validation at the router. |
| 3 | `msg` longer than 200 characters returns 422, bound stated in the schema | Integration | `test_get_echo_with_201_char_msg_returns_422`, `test_get_echo_with_200_char_msg_returns_200`, `test_openapi_echo_msg_parameter_declares_max_length_200`, `test_echo_query_rejects_201_char_msg`, `test_echo_query_accepts_200_char_msg` | Verifying it needs no navigation or interaction: it is a validation rule, and the OpenAPI assertion is what shows the bound is declared rather than hand-checked. |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_openapi_echo_200_response_references_echo_response_schema`, `test_create_app_registers_echo_route` | Verifying it needs no navigation or interaction: it is a structural property of the route's declared response model. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/echo?msg=hello, Then the status is 200 and the body is {"echo": "hello"} |
| 2 | No `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/echo with no query string, Then the status is 422 and detail[0].loc is ["query", "msg"] |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client sends GET /api/echo with a 201-character msg, Then the status is 422 and detail[0].type is string_too_long; edge: a 200-character msg returns 200 |
| 4 | Response defined by a Pydantic schema | covered at Integration, see Criterion coverage | Given the backend is running, When a reader opens /openapi.json, Then the 200 response of GET /api/echo references the EchoResponse schema |

## Manual verification plan
This feature has no UI. Every check below is made against the running backend with `curl` or a browser address bar. The backend base URL is `http://localhost:8010` (the port `docker-compose.yml` publishes); when a handover rebuild moved the stack to free ports, use the backend port its run record names instead.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
Prerequisites: the stack is running (`docker compose up -d` at the repository root) and `curl -s http://localhost:8010/api/version` answers 200.
1. Run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser → the page shows `{"echo":"hello world"}`.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: as for Criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (or `Unprocessable Content`), and the body is a `detail` list whose first entry has `"type":"missing"` and `"loc":["query","msg"]`. It is not a 500 and not a 200.

### Criterion 3: `msg` longer than 200 characters returns 422, bound declared in the schema
Prerequisites: as for Criterion 1, plus `python3` on the PATH to build the long strings.
1. Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"` → it prints `422`.
2. Run `curl -s "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"` → the body's first `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}`.
3. Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*200)')"` → it prints `200` (exactly 200 characters is allowed).
4. Open `http://localhost:8010/docs`, expand `GET /api/echo` → the `msg` parameter is marked required and its schema shows `maxLength: 200`, which shows the bound is declared rather than checked in the handler.
5. Open `backend/app/routers/echo.py` → the handler body contains no length comparison and no `HTTPException`; the bound appears only in `backend/app/schemas/echo.py`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/openapi.json` and find `paths` → `/api/echo` → `get` → `responses` → `200` → its schema is `{"$ref": "#/components/schemas/EchoResponse"}`.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with the single field `echo: str`, and `backend/app/routers/echo.py` declares `response_model=EchoResponse` and returns an `EchoResponse`, not a dict.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.
