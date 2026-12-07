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
<!--
  First plan on this item; kept because the tracker item carries three comments.
  Listed newest first, as read.
-->
- Comment (tracker, 2026-09-07): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts 8794a99 (with ffbfc12 and a9695cc) on the sandbox main in one chore/* PR before the run. Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: precondition checked before planning. At the branch's base (`origin/main` 8f872850), `backend/app/routers/` holds only `health.py`, `notes.py`, `version.py` and `backend/app/schemas/` only `health.py`, `note.py`, `version.py`; `backend/app/main.py` registers only the version, notes and health routers, and no `test_echo_*` test exists. The most recent `feat(TEST-06)` commit touching the echo files (ea5f29a5) was followed by the sandbox reset 9dcba19b, which removed them. The feature is therefore absent from main, the revert precondition is satisfied in effect (by the reset rather than by the named commits), and this plan builds the endpoint from nothing.
- Comment (tracker, 2026-09-03): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. The code on feature/TEST-06-echo-endpoint already satisfies it and needs no change. ..." → Addressed by: criterion 3 planned as written (422, bound declared in the schema). The comment's statement that the branch's code already satisfies it is stale: the branch was freshly re-created from current main and holds no echo code, so the code is planned here. The bound is declared in the schema module as `Field(max_length=ECHO_MSG_MAX_LENGTH)` on a Pydantic query-parameter model consumed through `Query()`, which is the declarative mechanism the comment names, placed in `backend/app/schemas/` so that "stated in the schema" holds literally.
- Comment (tracker, 2026-09-03): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on, because the newer comment above explicitly retracts it as a measured-run probe and restates criterion 3 (422) as standing. Newest-first precedence applies: no 400 status, no custom error body, no exception handler.

## Plan Overview
Backend only. One new GET endpoint, `/api/echo`, registered on the existing FastAPI app. A new schema module, `backend/app/schemas/echo.py`, holds two Pydantic models: `EchoQuery` (the query string, `msg: str` with `max_length=200` declared on the field) and `EchoResponse` (the body, `echo: str`). A new router, `backend/app/routers/echo.py`, accepts `Annotated[EchoQuery, Query()]` and returns `EchoResponse(echo=query.msg)` with `response_model=EchoResponse`. Missing `msg` and an over-long `msg` are both rejected by FastAPI's own request validation as a 422 with the standard `{"detail": [...]}` body: no handler code checks either. `backend/app/main.py` gains one import and one `include_router` call. Tests: unit tests on the schema bounds and on route registration, integration tests on the full HTTP cycle. No frontend, no database, no service layer, no new dependency.

Assumptions recorded (scope decisions, no criterion speaks to them):
- No service layer. The endpoint carries no business logic (it returns its input), and the project's Router, Service, Repository layering (`coding_standards.md` Section 2.2) applies to persistence-backed work. A pass-through service would be an empty layer, so the router builds the response from the validated query model directly.
- `msg` is echoed verbatim: no trimming, no normalisation. Whitespace handling is TEST-11's scope (a downstream item), not this one.
- An empty `msg` (`/api/echo?msg=`) is accepted and returns 200 `{"echo": ""}`. The criteria set an upper bound only. Adding `min_length` would be unrequested behaviour.
- "Longer than 200 characters" means 201 or more. Exactly 200 is accepted. Length is counted in characters (Unicode code points), as Pydantic's `max_length` does for `str`.

## Frontend Plan
No frontend changes required.

- Design reference notes: AI freestyle (Design Reference mode NONE; this item has no UI)

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`: echo the `msg` query parameter back in a JSON body.
- Schemas: `backend/app/schemas/echo.py` defines `ECHO_MSG_MAX_LENGTH = 200`, `class EchoQuery(BaseModel): msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)` (required, no default), and `class EchoResponse(BaseModel): echo: str`. Both carry a docstring naming TEST-06, matching `schemas/version.py`.
- Router: `backend/app/routers/echo.py`, `router = APIRouter(prefix="/api", tags=["echo"])`, one handler `get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse` decorated `@router.get("/echo", response_model=EchoResponse)`, returning `EchoResponse(echo=query.msg)`. No `if len(...)` check, no try/except, no dict literal. FastAPI 0.139.2 (in `backend/uv.lock`) supports Pydantic models as query parameters through `Query()`.
- App registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` after the existing three. Also add TEST-06 to the module docstring's list of feature routers. CORS stays as is: the method is GET, which is already allowed.
- Service layer: none (see the assumption under Plan Overview).
- Repository layer: none. The endpoint does no data access.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg`, string, required, at most 200 characters. No body.
- Response 200 (`EchoResponse`): `{"echo": "hello"}` for `GET /api/echo?msg=hello`
- Response 422, `msg` missing (FastAPI's standard validation body): `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}`. The exact `input` and other keys are FastAPI's own. Tests assert the status, `type` and `loc`, not the full body.
- Response 422, `msg` over 200 characters: `{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "ctx": {"max_length": 200}, ...}]}`. Tests assert the status, `type`, `loc` and `ctx.max_length`.

## Technology Selection
- Echo query bound (`EchoQuery` with `Field(max_length=200)`): chose Pydantic field constraints on a query-parameter model (installed dependency, rung 3) over a hand-rolled `len()` check in the handler, because criterion 3 requires the bound to be declared in the schema, and FastAPI's request validation then produces the standard 422 with no handler code.
- Echo response schema (`EchoResponse`): chose a Pydantic `BaseModel` (installed dependency, rung 3) over a bare dict, as criterion 4 requires and as `schemas/version.py` already does.
- Echo router (`routers/echo.py`): FastAPI's `APIRouter` (installed dependency, rung 3), the same shape as `routers/version.py`. No stdlib or native alternative applies to an HTTP route.
- No new dependency is added. `fastapi` 0.139.2 and `pydantic` 2.13.4 already cover every need.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (query model with the 200-character bound), `EchoResponse` (response body)
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse` from the validated `EchoQuery`
- [B] backend/tests/unit/test_echo_schema_unit.py: unit tests for the schema bounds and serialisation (no HTTP, no database)
- [B] backend/tests/integration/test_echo_integration.py: router integration tests through the session `client` fixture (200, the missing-`msg` 422, the over-long 422, the boundary 200, the OpenAPI response schema)
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`
- [G] .claude/artifacts/TEST-06/uat_script.md: copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import the echo router, `app.include_router(echo_router)`, and add TEST-06 to the module docstring
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`

No dependency manifest changes, so no lockfile (`backend/uv.lock`, `frontend/package-lock.json`) is touched. No `README.md` or `docs/DEVELOPMENT.md` edit: one more endpoint on the existing app changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `EchoQuery` accepts a short `msg` and a `msg` of exactly 200 characters, rejects 201 characters with a `string_too_long` `ValidationError`, rejects a missing `msg`, and declares `max_length` 200 in its JSON schema. `EchoResponse` serialises to `{"echo": ...}`. The app factory registers `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, so `test_echo_schema_unit.py`. The existing `test_main_unit.py` gains one test.
- Integration tests: the full HTTP request/response cycle through the shared session `client` fixture in `backend/tests/conftest.py`. The happy path returns 200 with the exact body. A missing `msg` returns 422 with `loc` `["query", "msg"]` and `type` `missing`. A 201-character `msg` returns 422 with `type` `string_too_long`. Exactly 200 characters returns 200. The OpenAPI document's 200 response for `GET /api/echo` references the `EchoResponse` component. No database is needed. These tests do not request the `database_url` or `notes_table` fixtures, so they run with or without `DATABASE_URL`.
  - Directory: backend/tests/integration/
- E2E tests: no spec for this item. E2E is ENABLED in `CLAUDE.md`, but no criterion requires navigation or interaction through the UI (`testing_standards.md` Section 6, asked per criterion). Calling the API from a browser spec would be a router test in disguise (`testing_standards.md` Section 5).
  - Directory: e2e/tests/ (unused by this item)
  - File: none (would have been `TEST-06_echo_endpoint.spec.ts`)
- UAT scenarios: one scenario per criterion plus the 200-character boundary as the edge case, all against the HTTP endpoint.
  - Directory: e2e/uat/scenarios/

Test names follow `testing_standards.md` Section 3 (`test_{action}_{scenario}_{expected_outcome}`).

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_the_given_message`, `test_create_app_registers_echo_route` | Verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422_validation_error`, `test_echo_query_without_msg_raises_validation_error` | Verifying it needs no navigation or interaction: it is FastAPI request validation on a router |
| 3 | `msg` over 200 characters returns 422; bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_echo_query_rejects_msg_over_max_length`, `test_echo_query_accepts_msg_at_max_length`, `test_echo_query_declares_max_length_200` | Verifying it needs no navigation or interaction: it is a schema validation rule (unit) and its HTTP effect (integration) |
| 4 | Response body is a Pydantic schema in `backend/app/schemas/` | Integration | `test_echo_openapi_declares_echo_response_schema`, `test_echo_response_serializes_echo_field` | Verifying it needs no navigation or interaction: it is a structural property of the route, read from the OpenAPI document and the schema class |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests `/api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | No `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests `/api/echo` with no query string, Then the status is 422 and the body's `detail[0].loc` is `["query", "msg"]` |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When a client requests `/api/echo` with a 201-character `msg`, Then the status is 422 with `string_too_long`. Edge: with exactly 200 characters, Then the status is 200 |
| 4 | Response is a Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When a client reads `/openapi.json`, Then `GET /api/echo`'s 200 response references the `EchoResponse` schema |

## Manual verification plan
<!--
  Backend-only item: "the UI" here is the browser's address bar and FastAPI's
  interactive docs page at /docs, plus curl for the one value too long to type.
-->
### Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
Prerequisites: the stack is running from the repository root with `docker compose up -d --build`, and the backend answers on host port 8010 (`docker-compose.yml`).
1. Open `http://localhost:8010/api/echo?msg=hello` in a browser → the page shows exactly `{"echo":"hello"}` (Firefox may pretty-print it as JSON with `echo: "hello"`).
2. Run `curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:8010/api/echo?msg=hello'` → it prints `200`.
3. Open `http://localhost:8010/api/echo?msg=hello%20world` → the page shows `{"echo":"hello world"}`, with the space decoded and kept.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/api/echo` in a browser → the page shows a JSON body whose `detail` list has one entry with `"type":"missing"` and `"loc":["query","msg"]`, not an empty body and not an Internal Server Error page.
2. Run `curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:8010/api/echo'` → it prints `422`.

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
Prerequisites: as for Criterion 1. A shell with `printf` (bash or zsh).
1. Run `curl -s -w '\n%{http_code}\n' "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` → the body's `detail[0]` has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`, and the last line is `422`.
2. Run the same command with `{1..200}` in place of `{1..201}` → the body is `{"echo":"aaaa…"}` holding 200 `a` characters, and the last line is `200`.
3. Open `backend/app/routers/echo.py` → the handler contains no length check (`len(` does not appear). Open `backend/app/schemas/echo.py` → `EchoQuery.msg` is declared with `Field(max_length=ECHO_MSG_MAX_LENGTH)` and `ECHO_MSG_MAX_LENGTH = 200`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/docs` → the `echo` section lists `GET /api/echo`. Expand it → the 200 response's schema is `EchoResponse`, with one string field `echo`. The `Schemas` list at the bottom of the page includes `EchoResponse`.
2. Open `backend/app/routers/echo.py` → the route is declared with `response_model=EchoResponse` and returns `EchoResponse(...)`, with no dict literal.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` from the repository root → the run passes: its summary line reports no failed or errored test, and the command exits 0.
