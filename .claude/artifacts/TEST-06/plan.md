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
- Comment (tracker, 2026-09-07): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Not acted on as a change, because its precondition is already met: on `origin/main` at `60c125d6` there is no `backend/app/routers/echo.py`, no `backend/app/schemas/echo.py`, no echo tests, and `backend/app/main.py` registers only the version, notes and health routers (read in this dispatch). The revert has landed, so planning now is what the comment permits.
- Comment (tracker, 2026-09-03): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler." → Addressed by: criterion 3 is planned as 422, and the bound is declared declaratively as `Query(max_length=ECHO_MSG_MAX_LENGTH)` with the constant owned by `backend/app/schemas/echo.py` (see Backend Plan). Its claim that "the code on feature/TEST-06-echo-endpoint already satisfies it" no longer holds: this branch was freshly cut from current main and holds no echo code, so the feature is planned in full.
- Comment (tracker, 2026-09-03): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because the newer comment above (same day) explicitly retracts it as a measured-run probe and restates criterion 3 as 422. Newest-first reading makes the retraction authoritative.
- Assumption (no comment covers it): an empty value (`GET /api/echo?msg=`) is a present `msg` and returns 200 with `{"echo": ""}`. No criterion asks for a minimum length, so none is added (no gold plating).
- Assumption: "the bound is stated in the schema" is read as the request-parameter schema FastAPI derives from the declaration (it appears as `maxLength: 200` on the `msg` parameter in `/openapi.json`), with the limit itself defined once as a constant in `backend/app/schemas/echo.py`. No `if len(msg) > 200` check exists anywhere in the handler.

## Plan Overview
Backend only. Add one read-only endpoint, `GET /api/echo`, as a new router `backend/app/routers/echo.py` returning a new Pydantic response model `EchoResponse` from `backend/app/schemas/echo.py`, and register the router in `create_app()` in `backend/app/main.py`, following the TEST-05/TEST-02 router shape (`APIRouter(prefix="/api", tags=[...])`, `response_model=`). No service layer: the endpoint carries no business logic beyond returning its input, so a service module would be an empty pass-through (KISS, and the item says "one router, one schema"). No database, no repository, no migration, no frontend.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`: returns `EchoResponse(echo=msg)`.
  - Router: `backend/app/routers/echo.py`, `router = APIRouter(prefix="/api", tags=["echo"])`, handler `get_echo(msg: Annotated[str, Query(max_length=ECHO_MSG_MAX_LENGTH)]) -> EchoResponse`, decorated `@router.get("/echo", response_model=EchoResponse)`.
  - `msg` has no default, so FastAPI makes it required and its own request validation answers a missing `msg` with 422 (criterion 2) before the handler runs.
  - The 200-character bound is declared by `Query(max_length=ECHO_MSG_MAX_LENGTH)`, so FastAPI's validation answers a 201+ character `msg` with 422 (criterion 3). The handler contains no length check and no try/except.
- Schema: `backend/app/schemas/echo.py`:
  - `ECHO_MSG_MAX_LENGTH = 200`: the one definition of the bound, imported by the router.
  - `class EchoResponse(BaseModel): echo: str`: the response body (criterion 4). Same shape as `VersionResponse`.
- Registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` after the existing three; the module docstring gains one sentence naming TEST-06's echo router, matching how it names the others. CORS already allows `GET`; no middleware change.
- Service layer: none (see Plan Overview).
- Repository layer: none.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg`, string, required, at most 200 characters. No body.
- Response:
  - 200: `{"echo": "hello"}` for `GET /api/echo?msg=hello` (body is `EchoResponse`).
  - 422 (missing `msg`): FastAPI's standard validation body, `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", ...}]}`.
  - 422 (`msg` of 201+ characters): FastAPI's standard validation body, `{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "ctx": {"max_length": 200}, ...}]}`.

## Technology Selection
- `GET /api/echo` router: chose FastAPI's `APIRouter` (installed, fastapi 0.139.2) over any hand-rolled routing, because the project's existing routers already use it.
- `msg` required and length bound: chose FastAPI's declarative `Query(max_length=...)` validation (installed) over a hand-written `if` check in the handler and over a custom exception handler, because the framework's own request validation already produces the 422 both criteria 2 and 3 ask for, and criterion 3 forbids a hand-rolled check.
- `EchoResponse` schema: chose a Pydantic `BaseModel` (installed, pydantic 2.13.4) over a bare dict, which criterion 4 rules out; no alternative needed.
- No new dependency is added; `backend/pyproject.toml` and `backend/uv.lock` are unchanged.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH = 200` and the `EchoResponse` Pydantic model
- [B] backend/app/routers/echo.py: `GET /api/echo` router with the declarative `msg` query bound
- [B] backend/tests/unit/test_echo_unit.py: unit tests for `EchoResponse` and the declared bound constant
- [B] backend/tests/integration/test_echo_integration.py: router integration tests for criteria 1 to 3 through the real HTTP cycle
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus an edge case
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from the Manual verification plan below
- [G] .claude/artifacts/TEST-06/uat_script.md: the copy of the manual UAT script build-feature Section 14 step 3 writes

### Modified files
- [B] backend/app/main.py: import and `include_router` the echo router; docstring names TEST-06
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`

No lockfile changes: this feature adds no dependency. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature changes no project structure, run configuration, dependency or test infrastructure, and neither document lists individual endpoints (checked: no `/api/version` or `/api/health` mention in either).

## Testing Strategy
- Unit tests: `EchoResponse` serialises `{"echo": ...}` from a string, keeps an empty string, and rejects a missing `echo` field with a `ValidationError`; `ECHO_MSG_MAX_LENGTH` is 200; `create_app()` registers `/api/echo`.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py, so `test_echo_unit.py` (and the existing `test_main_unit.py`)
- Integration tests: `GET /api/echo` through FastAPI's `TestClient` (the session-scoped `client` fixture in `backend/tests/conftest.py`): 200 happy path, 422 missing `msg`, 422 at 201 characters, 200 at exactly 200 characters (boundary), and the OpenAPI document declaring `maxLength: 200` on `msg`. No database is touched, so these need no `DATABASE_URL`.
  - Directory: backend/tests/integration/
- E2E tests: none. No criterion involves navigation or interaction through the UI: no frontend consumes the endpoint (Tier Selection, fourth question, answered per criterion below).
  - Directory: e2e/tests/
  - File: none for this feature (would be `TEST-06_echo_endpoint.spec.ts`)
- UAT scenarios: one Gherkin scenario per criterion plus one boundary edge case (exactly 200 characters returns 200), and the manual script driven with `curl`.
  - Directory: e2e/uat/scenarios/ and e2e/uat/scripts/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_echoed_msg` | Verifying it needs no navigation or interaction: no UI consumes the endpoint; it is a router request/response behaviour |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration | `test_get_echo_without_msg_returns_422` | Verifying it needs no navigation or interaction: it is the router's request validation |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_openapi_declares_msg_max_length_200` | Verifying it needs no navigation or interaction: it is a declarative validation bound, observable in the HTTP status and the OpenAPI schema |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit | `test_echo_response_serialises_echo_field`, `test_echo_response_rejects_missing_echo_field` | Verifying it needs no navigation or interaction: it is a schema definition, checked on the model itself |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the API is running, When I request `GET /api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | Missing `msg` returns 422 | covered at Integration, see Criterion coverage | Given the API is running, When I request `GET /api/echo` with no query string, Then the status is 422 and the body's `detail` names `query` / `msg` as missing |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the API is running, When I request `GET /api/echo` with a 201-character `msg`, Then the status is 422 and the detail type is `string_too_long` |
| 4 | Pydantic response schema | covered at Unit, see Criterion coverage | Given the OpenAPI document, When I read the 200 response of `GET /api/echo`, Then it references the `EchoResponse` schema |

## Manual verification plan
None of the four criteria is verifiable through the UI: no frontend screen calls `GET /api/echo`. The observable check is the HTTP response, read with `curl` against the running backend, and the OpenAPI document.

Prerequisites (all criteria): on branch `feature/TEST-06-echo-endpoint`, the stack started from the repository root with `docker compose up -d --build`, and `docker compose ps` showing the `backend` service running. The backend is published on host port 8010 by `docker-compose.yml` (`"8010:8010"`). Run the steps in bash or zsh.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`
1. In a terminal, run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the first response line reads `HTTP/1.1 200 OK`.
2. Read the body of that response → exactly `{"echo":"hello"}`.
3. Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"` → the body is `{"echo":"hello world"}`, showing the query string was URL-decoded end to end.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
1. Run `curl -i "http://localhost:8010/api/echo"` → the first response line reads `HTTP/1.1 422 Unprocessable Entity` (not 500, not 200).
2. Read the body → a JSON object with a `detail` array whose entry has `"type":"missing"` and `"loc":["query","msg"]`.

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
1. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` (the shell expands it to 201 letters `a`) → `HTTP/1.1 422 Unprocessable Entity`, and the body's `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
2. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..200})"` (exactly 200 letters) → `HTTP/1.1 200 OK` with the 200 letters echoed back under `echo`.
3. Open `http://localhost:8010/openapi.json` in a browser (or `curl -s` it) and find `paths` → `/api/echo` → `get` → `parameters` → the `msg` entry → its `schema` reads `"maxLength":200` and the parameter is `"required":true`. This is the bound stated in the schema.
4. Open `backend/app/routers/echo.py` → the handler contains no `len(` check; the bound appears only as `Query(max_length=ECHO_MSG_MAX_LENGTH)`.

### Criterion 4: the response body is a Pydantic schema in `backend/app/schemas/`
1. In `http://localhost:8010/openapi.json`, read `paths` → `/api/echo` → `get` → `responses` → `200` → `content` → `application/json` → `schema` → it is `{"$ref":"#/components/schemas/EchoResponse"}`.
2. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with the single field `echo: str`; `backend/app/routers/echo.py` returns `EchoResponse(...)`, never a dict literal.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test and the command exits 0.
