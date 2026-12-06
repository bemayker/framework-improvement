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
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Code revert pending: the operator reverts 8794a99 (with ffbfc12 and a9695cc) on the sandbox main in one chore/* PR before the run. Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: checking the precondition before planning. `origin/main` @ 92b5cd31 (this branch's base) holds no echo code: `backend/app/routers/` holds only `health`, `notes`, `version`, `backend/app/schemas/` only `health`, `note`, `version`, `backend/app/main.py` registers only those three routers, and `git grep -i echo origin/main -- backend e2e` finds one unrelated docstring in `test_notes_integration.py` and no echo endpoint, schema, test or UAT file. The feature is therefore absent from main and the plan proceeds as a full, from-scratch build of all four criteria.
- Comment (tracker, middle): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. The code on feature/TEST-06-echo-endpoint already satisfies it and needs no change. ..." → Addressed by: criterion 3 is planned as written, 422 from FastAPI's own validation, with the 200-character bound declared declaratively rather than in the handler. The bound lives on the Pydantic query model `EchoQuery` in `backend/app/schemas/echo.py` (`Field(max_length=ECHO_MSG_MAX_LENGTH)`), bound to the route with `Annotated[EchoQuery, Query()]`: that is the same declarative `max_length` the comment names, placed where criterion 3 says ("stated in the schema"), and FastAPI 0.139.2 (the version `backend/uv.lock` pins) supports query-parameter models. Not acted on: the sentence "the code on feature/TEST-06-echo-endpoint already satisfies it and needs no change", which described measured run 2's branch; this branch was freshly cut from main @ 92b5cd31 and carries no echo code, so the code is planned in full.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because the newer comment above explicitly retracts it as a measured-run probe and restores criterion 3 (422). Newer comments override older ones, so no 400 response, no custom error body and no exception handler are planned.
- Assumption (no comment covers it): an empty `msg` (`GET /api/echo?msg=`) is present and within the bound, so it returns 200 with `{"echo": ""}`. No criterion asks for a minimum length; adding one would be gold plating (`user_story_alignment.md` Section 3).

## Plan Overview
Backend only. One new Pydantic schema module (`backend/app/schemas/echo.py`) declaring the query-parameter model `EchoQuery` (with the 200-character bound) and the response model `EchoResponse`; one new router (`backend/app/routers/echo.py`) exposing `GET /api/echo` under the same `/api` prefix the version and health routers use; one line of registration in `backend/app/main.py`. No service, repository, model or migration: the endpoint has no business logic and no persistence, so the Router → Service → Repository chain (`coding_standards.md` Section 2.2, which scopes it to a backend "with data persistence") has nothing to put in the lower two layers, and a pass-through service would be an abstraction with no content. Tests: unit tests for the schema, integration tests through the HTTP cycle, and one app-factory unit test asserting the route is registered. No frontend, no E2E (no UI criterion), UAT artifacts as the build mandates.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo` with query parameter `msg` (required, string, at most 200 characters). Returns the given text as `EchoResponse`. Missing `msg` or `msg` over 200 characters is rejected by FastAPI's request validation with its standard 422 body before the handler runs.
- Schemas (`backend/app/schemas/echo.py`):
  - `ECHO_MSG_MAX_LENGTH = 200`, module constant (UPPER_SNAKE_CASE per `coding_standards.md` Section 2.1), the single source of the bound.
  - `EchoQuery(BaseModel)`: `msg: str = Field(max_length=ECHO_MSG_MAX_LENGTH)`, no default, so the field is required. This is where criterion 3's bound is stated.
  - `EchoResponse(BaseModel)`: `echo: str`. This is criterion 4's schema.
- Router (`backend/app/routers/echo.py`): `router = APIRouter(prefix="/api", tags=["echo"])`; `@router.get("/echo", response_model=EchoResponse)`; handler `def get_echo(query: Annotated[EchoQuery, Query()]) -> EchoResponse: return EchoResponse(echo=query.msg)`. No length check, no try/except and no dict literal in the handler.
- Registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` after the existing three `include_router` calls; the module docstring's list of registering features gains one clause naming TEST-06. Nothing else in the factory changes. The CORS middleware already allows `GET`.
- Service layer: none (no business logic; see Plan Overview).
- Repository layer: none (no persistence).
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query string `msg` (required, string, 0 to 200 characters). No body.
- Response:
  - 200, `application/json`, schema `EchoResponse`: `{"echo": "hello"}` for `?msg=hello`.
  - 422, FastAPI's standard validation body, when `msg` is missing, e.g. `{"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", ...}]}`.
  - 422, same shape, when `msg` exceeds 200 characters, e.g. `{"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "ctx": {"max_length": 200}, ...}]}`.

## Technology Selection
- Length bound on `msg`: chose Pydantic's `Field(max_length=...)` on a query-parameter model, an installed dependency (FastAPI 0.139.2 and Pydantic, already in `backend/uv.lock`), over a hand-rolled `len()` check in the handler, because criterion 3 forbids the handler check and the declarative bound also yields FastAPI's standard 422 with no code of ours.
- Required-parameter rejection (422 on missing `msg`): chose FastAPI's built-in request validation (a required field with no default) over any custom handling; no code is written for it.
- `EchoResponse` and `EchoQuery` schemas: Pydantic `BaseModel`, the installed dependency every existing schema in `backend/app/schemas/` already uses; no alternative needed.
- `backend/app/routers/echo.py`: FastAPI `APIRouter`, the installed framework the three existing routers use; no stdlib or platform alternative applies.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH`, `EchoQuery` (the bounded, required `msg` query parameter) and `EchoResponse` (`echo: str`).
- [B] backend/app/routers/echo.py: `GET /api/echo` router returning `EchoResponse` from the validated `EchoQuery`.
- [B] backend/tests/unit/test_echo_schema_unit.py: unit tests for `EchoQuery` bounds and requiredness and `EchoResponse` serialization.
- [B] backend/tests/integration/test_echo_integration.py: HTTP-cycle tests for 200, missing `msg` 422, over-bound 422, the 200-character boundary, and the OpenAPI response schema.
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per criterion plus the boundary edge case (UAT Generation is ENABLED).
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from this plan's `## Manual verification plan`.
- [G] .claude/artifacts/TEST-06/uat_script.md: the artifact copy of the manual UAT script (build-feature Section 14 step 3).

### Modified files
- [B] backend/app/main.py: import the echo router and add `app.include_router(echo_router)`; add TEST-06 to the docstring's list of registering features.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`.

No dependency manifest changes, so no lockfile is regenerated. Neither `README.md` nor `docs/DEVELOPMENT.md` needs an edit: the feature adds one route and changes no project structure, run configuration, dependency or test infrastructure. No E2E spec is produced: no criterion is covered at the E2E tier (see Criterion coverage).

## Testing Strategy
- Unit tests: `EchoQuery` accepts a 200-character `msg`, rejects a 201-character one with a `string_too_long` `ValidationError`, rejects a missing `msg`; `EchoResponse(echo="hello").model_dump()` equals `{"echo": "hello"}`; the app factory registers `/api/echo`. No database, no HTTP.
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (`test_echo_schema_unit.py`; the factory test goes in the existing `test_main_unit.py`)
- Integration tests: the full HTTP cycle through the session-scoped `client` fixture in `backend/tests/conftest.py` (the endpoint needs no database; the app's lifespan skips schema setup when `DATABASE_URL` is unset): 200 happy path, 422 missing `msg`, 422 over-bound `msg`, 200 at exactly 200 characters, and the OpenAPI document's 200 response for `/api/echo` referencing `EchoResponse`.
  - Directory: backend/tests/integration/
- E2E tests: not warranted. No criterion involves navigation or interaction through the UI; the feature has no frontend (`testing_standards.md` Section 6, fourth question, asked per criterion below). Calling the API from a browser spec would be a router integration test in disguise (`testing_standards.md` Section 5).
  - Directory: e2e/tests/
  - File: none for this feature
- UAT scenarios: one scenario per criterion plus the 200-character boundary edge case, phrased at the API level.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_given_msg` | Verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI |
| 2 | `GET /api/echo` with no `msg` returns 422 | Integration, Unit | `test_get_echo_without_msg_returns_422`, `test_echo_query_without_msg_raises_validation_error` | Verifying it needs no navigation or interaction: it is request validation at the router |
| 3 | `msg` over 200 characters returns 422, bound stated in the schema | Integration, Unit | `test_get_echo_with_msg_over_200_characters_returns_422`, `test_get_echo_with_msg_of_exactly_200_characters_returns_200`, `test_echo_query_rejects_msg_longer_than_200_characters`, `test_echo_query_accepts_msg_of_exactly_200_characters` | Verifying it needs no navigation or interaction: it is a schema validation rule, proven at the schema (unit) and through HTTP (integration) |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Unit, Integration | `test_echo_response_serializes_to_echo_key`, `test_get_echo_openapi_200_response_references_echo_response`, `test_create_app_registers_echo_route` | Verifying it needs no navigation or interaction: it is a structural property of the code, visible in the schema and the OpenAPI document |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo?msg=hello`, Then I get 200 and `{"echo": "hello"}` |
| 2 | `GET /api/echo` with no `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo` with no query string, Then I get 422 with a `missing` error on `msg` |
| 3 | `msg` over 200 characters returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I request `/api/echo` with a 201-character `msg`, Then I get 422 with a `string_too_long` error; and with a 200-character `msg` I get 200 |
| 4 | Response body defined by a Pydantic schema | covered at Unit and Integration, see Criterion coverage | Given the backend is running, When I open `/openapi.json`, Then the 200 response of `GET /api/echo` references the `EchoResponse` schema |

## Manual verification plan
This feature has no UI. Each criterion is verified against the running backend from a browser address bar or a terminal, and by the named test files.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
Prerequisites: the stack is up (`docker compose up -d` at the repo root), so the backend answers on `http://localhost:8010`.
1. In a terminal, run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser → the page shows `{"echo":"hello world"}` (the space round-trips through query-string decoding).
3. Run `uv run --directory backend pytest -q tests/integration/test_echo_integration.py` → the summary line reports no failed or errored test and the command exits 0.

### Criterion 2: `GET /api/echo` with no `msg` returns 422
Prerequisites: as for Criterion 1.
1. Run `curl -i "http://localhost:8010/api/echo"` → the status line reads `HTTP/1.1 422 Unprocessable Entity` (not 500, not 200), and the body is a `detail` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`.
2. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py` → the summary line reports no failed or errored test and the command exits 0.

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
Prerequisites: as for Criterion 1. The 200-character value below is `0123456789` written 20 times; the 201-character value is the same string followed by `x`.
1. Run `curl -i "http://localhost:8010/api/echo?msg=01234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789012345678901234567890123456789x"` → status `422 Unprocessable Entity`, and the body's `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
2. Run the same command without the trailing `x` (exactly 200 characters) → status `200 OK`, and the body's `echo` value is the 200-character string.
3. Open `backend/app/schemas/echo.py` → `ECHO_MSG_MAX_LENGTH = 200` and `Field(max_length=ECHO_MSG_MAX_LENGTH)` on `EchoQuery.msg` are there; open `backend/app/routers/echo.py` → the handler contains no `len(` and no length comparison.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: as for Criterion 1.
1. Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` → the 200 response's schema is named `EchoResponse` with one string property `echo`.
2. Open `backend/app/routers/echo.py` → the route declares `response_model=EchoResponse` and the handler returns `EchoResponse(echo=...)`, with no dict literal.
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` → the summary line reports no failed or errored test and the command exits 0.
