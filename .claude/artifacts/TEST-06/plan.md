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
- Comment (tracker): "Reset to to do on 2026-09-07 for measured run 3 (operator-checklist Section S state reset). This item was built and merged in measured run 2 (PR #23, squash 8794a99 on main). [...] Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: verifying the precondition before planning. On this branch (created from origin/main at dc046b6) `backend/app/routers/` holds only `health.py`, `notes.py` and `version.py`, a grep of `backend/app` and `backend/tests` finds no echo router, schema or test, and `main.py` registers only the version, notes and health routers. The feature is absent from main, so the revert condition is met and this plan is written against a main without it.
- Comment (tracker): "Retracting the previous comment. It was a measured-run probe, not a real requirement. [...] Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. The code on feature/TEST-06-echo-endpoint already satisfies it and needs no change. [...] No action needed on this item." → Addressed by: criterion 3 is planned as written in the description (422 on a msg over 200 characters, the bound declared declaratively, never a hand-rolled check). Its remark that the branch "already satisfies it" is stale and not acted on: the branch was freshly created from current main for this run and holds no echo code (see the comment above), so the endpoint is built new. Assumption recorded: the description's wording ("stated in the schema") is the operative rule, so the bound is declared as `Field(max_length=ECHO_MSG_MAX_LENGTH)` on a Pydantic query model in `backend/app/schemas/echo.py`, bound to the query string with FastAPI's `Query()`. That is the same declarative validation the retraction names (`Query(max_length=...)`), placed in the schema module so both the bound and criterion 4's response schema live in `backend/app/schemas/`.
- Comment (tracker): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because it is superseded by the newer retraction comment above, which withdraws it explicitly as a measured-run probe and restores criterion 3 (422). No custom exception handler and no 400 body are planned.
- Assumption (no comment): an empty `msg` (`GET /api/echo?msg=`) is a present parameter, so it returns 200 with `{"echo": ""}`. No criterion asks for a minimum length, and adding one would be gold plating (`user_story_alignment.md` Section 3).

## Plan Overview
One backend-only GET endpoint, `/api/echo`, following the router-plus-schema shape TEST-05 and TEST-02 established. A new schema module `backend/app/schemas/echo.py` declares the request bound (an `EchoQuery` model whose `msg: str` field carries `max_length=200`, required, no default) and the response body (`EchoResponse` with `echo: str`). A new router `backend/app/routers/echo.py` (prefix `/api`, tag `echo`) takes `Annotated[EchoQuery, Query()]` and returns `EchoResponse(echo=query.msg)`, with `response_model=EchoResponse`. FastAPI's own request validation produces the 422 for a missing or over-long `msg`, so the handler contains no validation code. The router is registered in `create_app()` in `backend/app/main.py`. No service layer: echoing the input is not business logic, and there is no persistence, so the Router to Service to Repository pattern's service and repository layers have nothing to hold (`coding_standards.md` Section 2.2 applies the pattern to backends with data persistence). No database, no frontend, no new dependency.

## Frontend Plan
No frontend changes required.
- Design reference notes: AI freestyle

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`: returns the given text as `{"echo": "<text>"}`; 422 (FastAPI's standard `{"detail": [...]}` validation body) when `msg` is missing or longer than 200 characters.
- Service layer: none. The handler only maps the validated query model to the response model; there is no business logic to place in a service.
- Repository layer: none (no persistence).
- Migrations: none.
- Schema module `backend/app/schemas/echo.py`: `ECHO_MSG_MAX_LENGTH = 200` (module constant, UPPER_SNAKE_CASE); `class EchoQuery(BaseModel)` with `msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)` and a docstring naming it the query parameters of GET /api/echo; `class EchoResponse(BaseModel)` with `echo: str`.
- Router `backend/app/routers/echo.py`: `router = APIRouter(prefix="/api", tags=["echo"])`; `@router.get("/echo", response_model=EchoResponse)`; `def get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse: return EchoResponse(echo=query.msg)`. No `if len(...)` check, no try/except, no dict literal.
- Registration: `backend/app/main.py` imports `router as echo_router` from `app.routers.echo` and calls `app.include_router(echo_router)` in `create_app()`, after the existing three; the module docstring gains one clause naming TEST-06's echo router. The CORS middleware's `allow_methods=["GET", "POST"]` already covers GET; nothing else in `main.py` changes.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query string `msg` (string, required, 0 to 200 characters). No body, no headers beyond the defaults.
- Response: 200 with `EchoResponse`, for example `{"echo": "hello"}` for `?msg=hello`. 422 with FastAPI's standard validation body when `msg` is absent (`{"detail": [{"type": "missing", "loc": ["query", "msg"], ...}]}`) or longer than 200 characters (`{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], ...}]}`).

## Technology Selection
- Request bound for `msg` (`EchoQuery` in `backend/app/schemas/echo.py`): chose Pydantic's `Field(max_length=...)` on a query model, bound with FastAPI's `Query()` (both installed: FastAPI 0.139.2 and Pydantic 2.13.4 in `backend/uv.lock`, query-parameter models supported) over a hand-rolled `len()` check in the handler, which criterion 3 forbids and which would also need its own 422 response.
- Response body (`EchoResponse` in `backend/app/schemas/echo.py`): chose a Pydantic `BaseModel` (installed) over a bare dict, which criterion 4 forbids.
- Echo router (`backend/app/routers/echo.py`): chose FastAPI's `APIRouter` (installed), the shape every existing router uses; no stdlib or native alternative serves HTTP routes here.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (request bound) and `EchoResponse` (response body)
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse`
- [B] backend/tests/unit/test_echo_unit.py: unit tests for the `EchoQuery` bound and the `EchoResponse` shape
- [B] backend/tests/integration/test_echo_integration.py: router tests through the full HTTP cycle (200, missing msg 422, over-long msg 422, boundary 200)
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-06/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and register the echo router in `create_app()`; one docstring clause naming TEST-06
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, matching the existing per-router registration tests
No dependency changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the `EchoQuery` bound (a 200-character msg validates, a 201-character msg raises `ValidationError`, a missing msg raises `ValidationError`, the constant is 200) and the `EchoResponse` serialization (`model_dump()` is `{"echo": ...}`). Plus the app factory registers `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, so `test_echo_unit.py`
- Integration tests: the router through the real HTTP cycle with the session-scoped `client` fixture from `backend/tests/conftest.py` (no database needed): 200 happy path, 422 on missing msg, 422 on a 201-character msg, 200 on exactly 200 characters, and that the 422 body is FastAPI's standard `detail` list locating `query`/`msg`.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion involves navigation or interaction through the UI (the feature has no frontend), so no criterion's covering tier is E2E and no spec is written (`testing_standards.md` Section 6).
  - Directory: e2e/tests/
  - File: none for this feature (would be `TEST-06_echo_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus one edge case (msg of exactly 200 characters returns 200), described as HTTP requests and responses.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_message_echoed`, `test_create_app_registers_echo_route` | Verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI. |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422`, `test_echo_query_without_msg_raises_validation_error` | Verifying it needs no navigation or interaction: it is FastAPI request validation on a router. |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_200_chars_returns_200`, `test_echo_query_rejects_msg_over_max_length`, `test_echo_query_accepts_msg_at_max_length`, `test_echo_msg_max_length_is_200` | Verifying it needs no navigation or interaction: it is a schema validation rule exercised through the router. |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_echo_response_serializes_to_echo_key` | Verifying it needs no navigation or interaction: it is the response model's shape, checked directly (the integration body assertion in criterion 1 covers it on the wire). |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/echo?msg=hello, Then the status is 200 and the body is {"echo": "hello"} |
| 2 | No `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/echo with no query string, Then the status is 422 and the body's detail names query msg as missing |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I GET /api/echo with a 201-character msg, Then the status is 422; and with a 200-character msg the status is 200 |
| 4 | Response body is a Pydantic schema in `backend/app/schemas/` | covered at Unit, see Criterion coverage | Given the OpenAPI document, When I read the 200 response of GET /api/echo, Then it references the EchoResponse schema with one string property echo |

## Manual verification plan
This feature has no UI. Every check below is an HTTP request to the running backend, made from a browser address bar or a terminal. The base URL is `http://localhost:8010` (the backend port `docker-compose.yml` publishes); if the handover rebuilt the stack on other ports, use the backend port its run record names.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
Prerequisites: the stack is up (`docker compose up -d --build` at the repo root) and `http://localhost:8010/api/version` answers 200.
1. In a terminal run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser → the page shows `{"echo":"hello world"}` (the URL-encoded space comes back decoded).

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: as for criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (not 500, not 200), and the body is a `detail` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`.

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
Prerequisites: as for criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"` → status 422, and the `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
2. Run `curl -i "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*200)')"` → status 200 and the body is `{"echo":"` followed by exactly 200 `a` characters and `"}`.
3. Open `backend/app/routers/echo.py` → the handler contains no length check (no `len(`, no `if`, no `HTTPException`); open `backend/app/schemas/echo.py` → `msg` is declared with `max_length` set to `ECHO_MSG_MAX_LENGTH`, which is `200`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` → the 200 response's schema is `EchoResponse` with one required string property `echo`.
2. Open `backend/app/routers/echo.py` → the route declares `response_model=EchoResponse` and returns `EchoResponse(...)`, not a dict literal.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
