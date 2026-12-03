# Implementation Plan, TEST-06: Echo endpoint

## Feature
> A small backend feature for the assisted lifecycle (Arm C of measured run 2). Deliberately narrow: one router, one schema, its tests.
>
> **What:** `GET /api/echo?msg={text}` returns the text it was given, so a caller can prove the API is reachable and that query-string handling works end to end.
>
> **Acceptance criteria**
> 1. `GET /api/echo?msg=hello` returns **200** with body `{"echo": "hello"}`.
> 2. `GET /api/echo` with no `msg` returns **422**, the framework's standard validation response, rather than a 500 or an empty 200.
> 3. `msg` longer than 200 characters returns **422**. The bound is stated in the schema, not enforced by a hand-rolled check in the handler.
> 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.
>
> **Notes:** Follows the shape TEST-02 established: a router under `backend/app/routers/`, registered in `backend/app/main.py`, with unit and integration tests. It touches `main.py`'s router registration, so it must not run concurrently with another item that does the same.

## Acceptance Criteria
- [ ] 1. `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`.
- [ ] 2. `GET /api/echo` with no `msg` returns 422, FastAPI's standard validation response, rather than a 500 or an empty 200.
- [ ] 3. `msg` longer than 200 characters returns 422; the bound is stated in the schema, not by a hand-rolled check in the handler.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not a bare dict in the router.

## Re-Plan Feedback
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: verified by the planner against this branch (origin/main at 8dfa3c0d) before planning. `git ls-files backend/app/routers backend/app/schemas` lists only health, notes and version (no `echo.py`); `backend/app/main.py` includes only `version_router`, `notes_router` and `health_router`; no tracked file under `backend/`, `frontend/src/` or `e2e/` mentions an echo endpoint; no TEST-06 UAT script or E2E spec is tracked. The only echo traces on disk are untracked, gitignored `__pycache__/echo.cpython-*.pyc` leftovers from earlier runs, which are not source and do not register a route. The feature is absent from main, so the comment's precondition holds and the item is planned from scratch.
- Comment (tracker): "Retracting the previous comment. It was a measured-run probe, not a real requirement ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler ..." → Addressed by: criterion 3 is planned as written (422). Its sentence that the code on `feature/TEST-06-echo-endpoint` already satisfies it is stale: the branch was freshly re-created from main and holds no echo code (see the line above), so the code is built anew. The bound is declared once, as `Field(max_length=200)` on the `EchoQuery` query-parameter model in `backend/app/schemas/echo.py`, consumed by the router as `Annotated[EchoQuery, Query()]`. That is the FastAPI `Query` declaration the comment names and also satisfies the description's "stated in the schema"; no length check in the handler.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422 ..." → not acted on because the newer comment above explicitly retracts it as a measured-run probe and reinstates criterion 3's 422. Newest wins.
- Merged since the last plan: n/a (fresh plan, branched from current main 8dfa3c0d; no earlier plan on this branch)

## Plan Overview
Backend only. One new router `backend/app/routers/echo.py` exposing `GET /api/echo`, one new schema module `backend/app/schemas/echo.py` holding the query model (with the 200-character bound) and the response model, registration of the router in `backend/app/main.py`, and unit plus integration tests. No service, repository, database, frontend or external API involvement: the endpoint has no business logic beyond returning its validated input.

Assumptions recorded (user_story_alignment.md Section 4):
1. An empty `msg` (`/api/echo?msg=`) is valid and returns `{"echo": ""}`. The criteria set an upper bound only; adding a minimum length would be gold plating.
2. Unknown extra query parameters are ignored (FastAPI default), not rejected; no criterion asks for rejection.
3. No service layer: there is no business logic to hold (coding_standards.md Section 2.2 scopes Router, Service, Repository to a backend with data persistence, and this endpoint persists nothing), and the project's Architecture Notes say "Keep every feature as small as possible". The router returns `EchoResponse(echo=query.msg)` directly.
4. Exactly 200 characters is accepted; 201 is the first rejected length ("longer than 200").

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo` with required query parameter `msg` (string, at most 200 characters), returning `EchoResponse`.
- Router: `backend/app/routers/echo.py`, `router = APIRouter(prefix="/api", tags=["echo"])`, handler `get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse` with `response_model=EchoResponse`. Same shape as `backend/app/routers/version.py`.
- Schemas: `backend/app/schemas/echo.py` with `ECHO_MSG_MAX_LENGTH = 200`, `class EchoQuery(BaseModel): msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)` and `class EchoResponse(BaseModel): echo: str`. A missing `msg` and an over-long `msg` are both rejected by FastAPI's request validation with its standard 422 body, with no exception handler and no check in the handler.
- Registration: `backend/app/main.py` imports `router as echo_router` and calls `app.include_router(echo_router)` after the existing three; the module docstring gains one sentence naming TEST-06. CORS methods are unchanged (`GET` is already allowed).
- Service layer: none (assumption 3).
- Repository layer: none.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo?msg={text}`
- Request: query parameter `msg`, required, string, 0 to 200 characters. No body.
- Response 200: `{"echo": "hello"}` for `msg=hello` (the `msg` value verbatim, after URL decoding).
- Response 422 (missing `msg`): FastAPI's standard body, e.g. `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}`.
- Response 422 (`msg` of 201+ characters): `{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "input": "...", "ctx": {"max_length": 200}}]}`.

## Technology Selection
- Query validation and the 200-character bound: chose Pydantic `Field(max_length=200)` on a query-parameter model consumed through FastAPI's `Query()` (both already installed: fastapi 0.139.2, pydantic 2.13.4 in `backend/uv.lock`) over a hand-rolled `len()` check in the handler, which criterion 3 forbids and which would not produce the standard 422.
- Response model `EchoResponse`: chose a Pydantic `BaseModel` (installed) over a bare dict, as criterion 4 requires; no alternative rung applies.
- Router module: no stdlib call, native platform feature or installed dependency replaces a FastAPI `APIRouter`, so it is built here following `routers/version.py`.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (query model with the bound) and `EchoResponse` (response body)
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse`
- [B] backend/tests/unit/test_echo_unit.py: unit tests for `EchoQuery` and `EchoResponse` validation and serialization
- [B] backend/tests/integration/test_echo_integration.py: HTTP request/response tests for `GET /api/echo` through the shared `client` fixture
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the 200-character boundary edge case
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan
- [G] .claude/artifacts/TEST-06/uat_script.md: copy of the manual UAT script (build-feature Section 14 step 3)

### Modified files
- [B] backend/app/main.py: import and `include_router` the echo router; docstring names TEST-06
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, matching the existing version and health route tests
No lockfile changes: no dependency is added. No `README.md` or `docs/DEVELOPMENT.md` change: neither lists API endpoints, and this feature changes no project structure, run configuration, dependency or test infrastructure. No E2E spec: no criterion needs the UI (see Criterion coverage).

## Testing Strategy
- Unit tests: `EchoQuery` accepts a 200-character `msg`, rejects a 201-character `msg` and a missing `msg` with `pydantic.ValidationError`; `EchoResponse` serializes to `{"echo": ...}`; the app factory registers `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, so `test_echo_unit.py`
- Integration tests: full HTTP cycle through the session-scoped `client` fixture in `backend/tests/conftest.py` (no database needed): 200 happy path, 422 missing `msg` asserting `detail[0].loc == ["query", "msg"]` and `type == "missing"`, 422 over-long `msg` asserting `type == "string_too_long"`, and 200 at exactly 200 characters.
  - Directory: backend/tests/integration/
- E2E tests: none. The toggle is ENABLED, but no criterion involves navigation or interaction through the UI (testing_standards.md Section 6, fourth question asked per criterion); this endpoint has no frontend consumer.
  - Directory: e2e/tests/
  - File: none for this feature
- UAT scenarios: one scenario per criterion plus the exactly-200-characters edge case, written as API-level Given/When/Then.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_with_msg_returns_200_and_echoes_text` | verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | Missing `msg` returns 422, the standard validation response | Integration | `test_get_echo_without_msg_returns_422_validation_error`, `test_echo_query_requires_msg` | verifying it needs no navigation or interaction: it is request validation at the router |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_echo_query_rejects_msg_longer_than_max_length`, `test_echo_query_accepts_msg_at_max_length` | verifying it needs no navigation or interaction: it is a schema validation rule, unit tests prove the bound lives in the schema |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_echo_response_serializes_to_echo_field`, `test_get_echo_with_msg_returns_200_and_echoes_text` | verifying it needs no navigation or interaction: it is a schema definition and its serialization |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the API is running, When a client requests `GET /api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | Missing `msg` returns 422 | covered at Integration, see Criterion coverage | Given the API is running, When a client requests `GET /api/echo` with no query string, Then the status is 422 and the body's `detail` names `msg` as missing |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the API is running, When a client requests `GET /api/echo` with a 201-character `msg`, Then the status is 422; and with exactly 200 characters the status is 200 |
| 4 | Pydantic response schema | covered at Unit, see Criterion coverage | Given the API is running, When a client opens `/docs`, Then `GET /api/echo` documents an `EchoResponse` schema with one string field `echo` |

## Manual verification plan
This feature has no screen of its own; each criterion is verified in a browser address bar or with curl against the running backend, which the compose stack publishes on `http://localhost:8010`.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
Prerequisites: the stack is up (`docker compose up -d --build` at the repo root) and `http://localhost:8010/api/version` answers.
1. Open `http://localhost:8010/api/echo?msg=hello` in a browser → the page shows the JSON `{"echo":"hello"}`.
2. Run `curl -i "http://localhost:8010/api/echo?msg=hello"` in a terminal → the first line reads `HTTP/1.1 200 OK` and the body is `{"echo":"hello"}`.
3. Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"` → the body is `{"echo":"hello world"}` (the URL-encoded space comes back decoded).

### Criterion 2: missing `msg` returns 422
Prerequisites: as Criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the first line reads `HTTP/1.1 422 Unprocessable Entity`, and the body is a `detail` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`. It is not a 500 and not an empty 200.

### Criterion 3: `msg` over 200 characters returns 422
Prerequisites: as Criterion 1.
1. Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..200})"` → prints `200` (exactly 200 characters is accepted).
2. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` → the first line reads `HTTP/1.1 422 Unprocessable Entity` and the body's `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}`.
3. Open `backend/app/routers/echo.py` → the handler contains no `len(` check; the bound appears only as `max_length` in `backend/app/schemas/echo.py`.

### Criterion 4: response body defined by a Pydantic schema
Prerequisites: as Criterion 1.
1. Open `http://localhost:8010/docs` → the `GET /api/echo` operation is listed; expand it and its 200 response shows the schema `EchoResponse` with one string property `echo`.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with `echo: str`; `backend/app/routers/echo.py` returns an `EchoResponse`, not a dict.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
