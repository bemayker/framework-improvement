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
- [ ] 2. `GET /api/echo` with no `msg` returns 422, FastAPI's standard validation response, rather than a 500 or an empty 200.
- [ ] 3. `msg` longer than 200 characters returns 422; the bound is stated in the schema, not enforced by a hand-rolled check in the handler.
- [ ] 4. The response body is defined by a Pydantic schema in `backend/app/schemas/`, not by a bare dict in the router.

## Re-Plan Feedback
- Comment (tracker), 2026-09-07: "Reset to to do ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: verified before planning. This branch equals origin/main at 23f48033 and holds no echo code: there is no `backend/app/routers/echo.py`, no `backend/app/schemas/echo.py`, no echo test, and `backend/app/main.py` registers only the version, notes and health routers (a repository-wide search for "echo" under backend/app, backend/tests and e2e matches only an unrelated docstring in test_notes_integration.py). The revert precondition holds, so the plan proceeds and every file below is new work.
- Comment (tracker), 2026-09-03 (later): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. ... PR #23 remains correct against the description." → Addressed by: criterion 3 is planned as 422 exactly as the description states. On how the bound is declared: the comment names `Query(max_length=...)`, the criterion says "stated in the schema"; this plan satisfies both readings by declaring the bound once on a Pydantic query model in `backend/app/schemas/echo.py` (`msg: str = Field(max_length=200)`) consumed by the router as `Annotated[EchoQuery, Query()]`, so the bound is a schema declaration in the schemas package and is still a declarative `Query` binding, never a handler check. The remark that the branch "already satisfies it" describes the pre-revert run-2 branch and no longer applies (see the 2026-09-07 line).
- Comment (tracker), 2026-09-03 (earlier): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because the newer 2026-09-03 comment retracts it explicitly as a measured-run probe and reinstates criterion 3 as written (422). Newest first decides it: no custom 400 handler, no `{"error": ...}` body.
- Assumption (no comment covers it): an empty `msg` (`GET /api/echo?msg=`) is not addressed by any criterion. The plan adds no `min_length`, so it returns 200 with `{"echo": ""}` by FastAPI's default behaviour; adding a lower bound would be scope the item did not ask for.
- Assumption: "longer than 200 characters" means a length of 201 or more is rejected and exactly 200 is accepted; `max_length=200` implements exactly that, and the boundary is tested on both sides.

## Plan Overview
Backend only. One new router (`GET /api/echo`) under `backend/app/routers/`, one new schema module under `backend/app/schemas/` carrying the query model (`EchoQuery`, with the 200-character bound) and the response model (`EchoResponse`), registration of the router in `backend/app/main.py`, and unit plus integration tests. No database, no service, no frontend, no external API.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo` with required query parameter `msg` (string, at most 200 characters). Returns 200 with `EchoResponse`. Missing `msg` or `msg` over 200 characters returns FastAPI's standard 422 validation response (`{"detail": [...]}`), produced by request validation before the handler runs.
- Schemas (`backend/app/schemas/echo.py`):
  - `ECHO_MSG_MAX_LENGTH = 200` (module constant, the single source of the bound).
  - `EchoQuery(BaseModel)`: `msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)`, required (no default).
  - `EchoResponse(BaseModel)`: `echo: str`.
- Router (`backend/app/routers/echo.py`): `router = APIRouter(prefix="/api", tags=["echo"])`, mirroring `routers/version.py`; handler `get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse` declared with `response_model=EchoResponse`, returning `EchoResponse(echo=query.msg)`. No `if len(...)` check, no `HTTPException`, no dict literal.
- Service layer: none. The handler copies one validated field into the response model; there is no business logic to place in a service, so adding `services/echo_service.py` would be an empty pass-through (`coding_standards.md` Section 1, KISS). The layered pattern's router rule ("NO business logic here") is respected because there is none.
- Repository layer: none (no persistence).
- Migrations: none.
- App registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` after the existing three; the module docstring's list of registering features gains TEST-06. CORS middleware is untouched (the method is GET, already allowed).

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query string `msg` (required, string, max 200 characters). No body.
- Response:
  - 200: `{"echo": "hello"}` for `?msg=hello` (schema `EchoResponse`).
  - 422 (missing `msg`): FastAPI standard body, e.g. `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", ...}]}`.
  - 422 (`msg` of 201+ characters): FastAPI standard body with `"type": "string_too_long"`, `"loc": ["query", "msg"]`, `"ctx": {"max_length": 200}`.

## Technology Selection
- Length bound on `msg`: chose Pydantic's declarative `Field(max_length=200)` on a FastAPI query-parameter model (FastAPI 0.139.2 and Pydantic 2.13.4, both already locked in `backend/uv.lock`) over a hand-written `len()` check in the handler, because the criterion requires the bound in the schema and the installed framework already produces the standard 422 for it.
- Missing-parameter rejection: chose FastAPI's built-in request validation (a required field with no default) over any custom handler, because it already yields the framework's standard 422.
- `EchoResponse` and `EchoQuery` schemas: no stdlib call, native platform feature or installed dependency replaces a two-model schema module; built here on the installed Pydantic.
- Echo router: no alternative exists for registering a new route; built on the installed FastAPI `APIRouter`, the project's own convention.
- No new dependency is added, so no lockfile changes.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (msg, max 200) and `EchoResponse` (echo) Pydantic models
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse` from an `EchoQuery` query model
- [B] backend/tests/unit/test_echo_unit.py: unit tests for `EchoQuery` and `EchoResponse` (bound, required field, declared maxLength, serialization)
- [B] backend/tests/integration/test_echo_integration.py: HTTP tests through the session `client` fixture for 200, missing-msg 422, over-length 422, the 200-character boundary and the OpenAPI response schema
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the 200-character boundary edge case (UAT Generation ENABLED)
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from this plan's Manual verification plan
- [G] .claude/artifacts/TEST-06/uat_script.md: the copy of the manual UAT script that build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and `include_router` the echo router; add TEST-06 to the module docstring's registration list
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route` asserting `/api/echo` is among the app's custom routes

No dependency changes, so no lockfile entry. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one endpoint and changes no project structure, run configuration, dependency or test infrastructure.

## Testing Strategy
- Unit tests: the schema layer, `EchoQuery` and `EchoResponse` validated directly with Pydantic (no app, no HTTP): 200-character `msg` accepted (edge), 201-character `msg` raises `ValidationError` (error), missing `msg` raises `ValidationError` (error), `EchoQuery.model_json_schema()` declares `maxLength` 200 on `msg` (the bound lives in the schema), `EchoResponse(echo="hello").model_dump()` equals `{"echo": "hello"}` (happy path). Plus the app-factory registration test in `test_main_unit.py`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (here `test_echo_unit.py`)
- Integration tests: the router through the full HTTP cycle using the existing session-scoped `client` fixture in `backend/tests/conftest.py` (no database needed): 200 with `{"echo": "hello"}`, 422 without `msg`, 422 with a 201-character `msg`, 200 with exactly 200 characters, and the OpenAPI document's 200 response for `GET /api/echo` referencing the `EchoResponse` schema.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion involves navigation or interaction through the UI; this is an API-only endpoint with no frontend consumer, so every criterion is covered at integration or unit level (`testing_standards.md` Section 6, asked per criterion below). With `E2E CI scope: plan` no spec is listed and none is created.
  - Directory: e2e/tests/
  - File: none for this feature
- UAT scenarios: one Gherkin scenario per criterion plus the 200-character boundary edge case, written against the HTTP API (request, status, body).
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_echoed_msg` | verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `GET /api/echo` without `msg` returns 422 | Integration, Unit | `test_get_echo_without_msg_returns_422`, `test_echo_query_without_msg_raises_validation_error` | verifying it needs no navigation or interaction: it is request validation at the router |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration, Unit | `test_get_echo_with_msg_over_200_characters_returns_422`, `test_get_echo_with_msg_of_200_characters_returns_200`, `test_echo_query_rejects_msg_longer_than_200_characters`, `test_echo_query_accepts_msg_of_200_characters`, `test_echo_query_declares_max_length_200_in_schema` | verifying it needs no navigation or interaction: it is a schema validation rule |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit, Integration | `test_echo_response_serializes_echo_field`, `test_get_echo_openapi_response_references_echo_response_schema` | verifying it needs no navigation or interaction: it is a structural property of the schema and route declaration |

The registration test `test_create_app_registers_echo_route` (unit, `test_main_unit.py`) backs criteria 1 to 3 by proving the route is wired into the app factory.

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When I GET `/api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | 422 without `msg` | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET `/api/echo` with no query string, Then the status is 422 and the body's `detail` names `msg` as missing |
| 3 | 422 over 200 characters | covered at Integration and Unit, see Criterion coverage | Given the backend is running, When I GET `/api/echo` with a 201-character `msg`, Then the status is 422 with `string_too_long`; and with exactly 200 characters, Then 200 |
| 4 | Pydantic response schema | covered at Unit and Integration, see Criterion coverage | Given the backend is running, When I open `/openapi.json`, Then the 200 response of `GET /api/echo` references `EchoResponse` |

## Manual verification plan
This feature has no UI: every criterion is verified against the HTTP API with curl and a browser, against the backend the compose stack publishes on host port 8010.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
Prerequisites: from the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running.
1. In a terminal run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser → the page shows `{"echo":"hello world"}` (the encoded space is decoded).

### Criterion 2: `GET /api/echo` without `msg` returns 422
Prerequisites: as for criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (or `Unprocessable Content`) and the body is a `{"detail": [...]}` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`; it is not a 500 and not an empty 200.

### Criterion 3: `msg` over 200 characters returns 422, bound stated in the schema
Prerequisites: as for criterion 1.
1. Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..201})"` (201 letters a) → `HTTP/1.1 422`, body `detail` entry with `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
2. Run the same command with `{1..200}` (exactly 200 letters a) → `HTTP/1.1 200 OK` and the body's `echo` value is the 200 letters.
3. Open `backend/app/schemas/echo.py` → `msg` is declared with `Field(max_length=ECHO_MSG_MAX_LENGTH)` and `ECHO_MSG_MAX_LENGTH = 200`; open `backend/app/routers/echo.py` → the handler contains no length check and no `HTTPException`.

### Criterion 4: response body defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` → the 200 response's schema is shown as `EchoResponse` with one string field `echo`.
2. Open `backend/app/routers/echo.py` → the route declares `response_model=EchoResponse` and returns `EchoResponse(echo=...)`, not a dict literal.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
