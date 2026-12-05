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
- Comment (tracker, newest): "Reset to to do on 2026-09-07 for measured run 3 ... Do not plan or build this item until that revert has merged; a plan against a main that already holds the feature measures nothing." → Addressed by: precondition checked against the checkout before planning. This branch was cut from `origin/main` at `d37a9cce`, and that tree holds no echo code: `backend/app/routers/` has only `health.py`, `notes.py`, `version.py`; `backend/app/schemas/` has only `health.py`, `note.py`, `version.py`; no `test_echo_*` file exists under `backend/tests/`; `backend/app/main.py` registers only the version, notes and health routers; a case-insensitive `grep` for `echo` over `backend/app`, `backend/tests` and `e2e` matches only a docstring in `test_notes_integration.py`. Git history shows TEST-06 merged and reverted many times (latest `feat(TEST-06)` merge is `ea5f29a5`, #316), and the current main state comes from the reset `db9018c6` (#1254). The specific revert of `8794a99` the comment names is superseded by those later resets, so the plan does not check for that commit; it checks the state the comment protects (main without the feature), and that state holds. The plan is therefore written against a main that does not hold the feature.
- Comment (tracker): "Retracting the previous comment. It was a measured-run probe, not a real requirement. ... Acceptance criterion 3 stands as written in the description: a msg over 200 characters returns 422, with the bound declared via Query(max_length=...) rather than checked in the handler. The code on feature/TEST-06-echo-endpoint already satisfies it and needs no change. ..." → Addressed by: criterion 3 is planned as written, 422 through FastAPI's standard validation response, with the bound declared as `Query(max_length=ECHO_MSG_MAX_LENGTH)`. The comment's claim that the branch already holds satisfying code is stale for this run: the branch is fresh from `d37a9cce` and holds no echo code, so the code is built from this plan. The comment's notes about the operator guide's Arm D are about framework docs, not this item, and need no action here.
- Comment (tracker, oldest): "A msg longer than 200 characters should return 400 with a {"error": "..."} body, not 422. The 422 shape is FastAPI's and we don't want it on this endpoint." → Not acted on because the newer comment above retracts it explicitly as a measured-run probe and restores criterion 3 as written (422). Newest-first reading puts the retraction on top, and the retraction agrees with the description.
- Assumption (no comment covers it): "the bound is stated in the schema" is read as the bound being declared in the endpoint's validation declaration, which FastAPI publishes in the OpenAPI schema as `maxLength: 200` on the `msg` query parameter, with the value held as the constant `ECHO_MSG_MAX_LENGTH = 200` in `backend/app/schemas/echo.py` beside the response schema. This matches the retraction comment's own wording (`Query(max_length=...)`). A Pydantic query-parameter model was considered and not chosen: it adds a second schema class for one field and the tracker comment names `Query`.
- Assumption (no comment covers it): an empty value (`GET /api/echo?msg=`) is not addressed by any criterion. FastAPI accepts it and the endpoint returns 200 `{"echo": ""}`. No `min_length` is added, per `user_story_alignment.md` Section 3 (no gold plating).
- Assumption (no comment covers it): no service layer. The endpoint has no business logic and no persistence; it maps a validated input into the response schema. `coding_standards.md` Section 2.2 scopes Router, Service and Repository to a backend with data persistence and puts query parameter validation in the router via schemas, and `CLAUDE.md` Architecture Notes say "Keep every feature as small as possible". The description itself says "one router, one schema, its tests".

## Plan Overview
Backend only. Add one FastAPI router, `backend/app/routers/echo.py`, exposing `GET /api/echo` with a required `msg` query parameter bounded at 200 characters by `Query(max_length=...)`, and one Pydantic response schema, `EchoResponse` in `backend/app/schemas/echo.py`. Register the router in `backend/app/main.py`'s `create_app()`, following the version router's shape (TEST-05) and the description's TEST-02 reference. Missing and over-long `msg` produce FastAPI's standard 422 validation response with no custom handler. Tests: integration tests through the session `client` fixture for every criterion, plus a unit assertion in `test_main_unit.py` that the route is registered. No database, no service, no frontend, no external API, no new dependency.

## Frontend Plan
No frontend changes required.

## Backend Plan
- Endpoints: `GET /api/echo?msg={text}`, returns the given text in `EchoResponse`. Router `APIRouter(prefix="/api", tags=["echo"])`, handler `get_echo(msg: Annotated[str, Query(max_length=ECHO_MSG_MAX_LENGTH)]) -> EchoResponse`, decorated `@router.get("/echo", response_model=EchoResponse)`, returning `EchoResponse(echo=msg)`. `msg` has no default, so FastAPI marks it required and a missing value is a 422. No length check, `if`, or `HTTPException` in the handler body.
- Schema: `backend/app/schemas/echo.py` holds `ECHO_MSG_MAX_LENGTH = 200` (UPPER_SNAKE_CASE constant) and `class EchoResponse(BaseModel)` with one field `echo: str`, docstring naming the endpoint, mirroring `backend/app/schemas/version.py`.
- Registration: `backend/app/main.py` imports `from app.routers.echo import router as echo_router` and adds `app.include_router(echo_router)` after the existing three; the module docstring gains one clause naming TEST-06's echo router. Nothing else in `main.py` changes (no CORS or lifespan edits).
- Service layer: none (see Re-Plan Feedback assumption; no business logic exists to place there).
- Repository layer: none, no data access.
- Migrations: none.

## API Integration Plan
No external API integration.

## API Contract
- Method: GET
- URL: `/api/echo`
- Request: query parameter `msg`, string, required, at most 200 characters. No body.
- Response: 200 with `EchoResponse`:
  ```json
  {"echo": "hello"}
  ```
  422 when `msg` is missing, FastAPI's standard validation body:
  ```json
  {"detail": [{"type": "missing", "loc": ["query", "msg"], "msg": "Field required", "input": null}]}
  ```
  422 when `msg` exceeds 200 characters:
  ```json
  {"detail": [{"type": "string_too_long", "loc": ["query", "msg"], "msg": "String should have at most 200 characters", "input": "aaaa...", "ctx": {"max_length": 200}}]}
  ```
  The 422 bodies are produced by FastAPI and Pydantic v2 (FastAPI `>=0.115.0` per `backend/pyproject.toml`), not by project code; tests assert the status code and the `type` and `loc` of the first `detail` entry, not the full body.

## Technology Selection
- Length bound on `msg` (criterion 3): chose FastAPI's built-in `Query(max_length=...)` (installed dependency) over a hand-rolled length check in the handler, because the criterion requires the bound in the declaration and FastAPI then returns its standard 422 and publishes `maxLength` in OpenAPI with no project code.
- Required `msg` (criterion 2): chose a parameter with no default (installed FastAPI behaviour) over an `Optional` parameter plus a manual check, because FastAPI already returns the standard 422 for a missing required query parameter.
- `EchoResponse` schema (criterion 4): chose a `pydantic.BaseModel` subclass (installed dependency, the project's existing schema convention) over a dataclass or a bare dict, because the criterion names a Pydantic schema and `response_model` needs one.
- Echo router module: no stdlib call, native platform feature or installed dependency replaces it; it is a thin `APIRouter` built here, the same shape as `backend/app/routers/version.py`.
- No new dependency is added.

## File Manifest
### New files
- [B] backend/app/schemas/echo.py: `ECHO_MSG_MAX_LENGTH = 200` and the `EchoResponse` Pydantic response schema (field `echo: str`).
- [B] backend/app/routers/echo.py: `GET /api/echo` router; required `msg` query parameter declared with `Query(max_length=ECHO_MSG_MAX_LENGTH)`; returns `EchoResponse(echo=msg)`.
- [B] backend/tests/integration/test_echo_integration.py: HTTP request/response tests for criteria 1 to 4 (200 echo, URL-decoded echo, missing msg 422, 201-character 422, 200-character boundary 200, OpenAPI declares `maxLength` 200 and the `EchoResponse` response schema).
- [G] e2e/uat/scenarios/TEST-06_echo_endpoint.feature: Gherkin scenarios, one per acceptance criterion plus the 200-character boundary edge case (UAT Generation ENABLED).
- [G] e2e/uat/scripts/TEST-06_echo_endpoint_uat_script.md: manual UAT script expanded from `## Manual verification plan`.
- [G] .claude/artifacts/TEST-06/uat_script.md: the copy of the manual UAT script that build-feature Section 14 step 3 writes.

### Modified files
- [B] backend/app/main.py: import the echo router and add `app.include_router(echo_router)` in `create_app()`; one docstring clause naming TEST-06.
- [B] backend/tests/unit/test_main_unit.py: add `test_create_app_registers_echo_route`, asserting `/api/echo` is among the app's custom route paths (same shape as the existing version and health route tests).

No lockfile changes: the feature adds no dependency, so neither `backend/uv.lock` nor `frontend/package-lock.json` is touched.
No documentation changes: the feature adds no directory, run configuration, dependency or test infrastructure, and neither `README.md` nor `docs/DEVELOPMENT.md` lists API endpoints (checked with `grep` for `/api/`, no matches), so neither needs an edit.
No E2E spec: no criterion involves navigation or interaction through a UI (see Criterion coverage), so no file under `e2e/tests/` is created.

## Testing Strategy
- Unit tests: route registration in the app factory, `test_create_app_registers_echo_route` added to the existing file. No service or utility logic exists to unit test (`testing_standards.md` Section 6: the unit tier is warranted by service-layer or utility business logic, and this feature adds none).
  - Directory: backend/tests/unit/
  - Naming: test_{module}_unit.py (existing `test_main_unit.py` extended)
- Integration tests: the router through the full HTTP cycle with the session-scoped `client` fixture from `backend/tests/conftest.py`; no database fixture is needed (the endpoint touches no database, like the version tests). Cases: `test_get_echo_returns_200_with_given_msg` (`msg=hello` gives 200 and exactly `{"echo": "hello"}`); `test_get_echo_returns_url_decoded_msg` (`msg=hello%20world%21` gives `{"echo": "hello world!"}`, the end-to-end query-string handling the feature names); `test_get_echo_without_msg_returns_422_validation_error` (status 422, first `detail` entry has `type` `missing` and `loc` `["query", "msg"]`); `test_get_echo_with_msg_over_200_chars_returns_422` (201 `a` characters, status 422, `type` `string_too_long`, `loc` `["query", "msg"]`); `test_get_echo_with_msg_of_exactly_200_chars_returns_200` (boundary, 200 `a` characters echoed back); `test_echo_openapi_declares_msg_max_length_200` (from `/openapi.json`, the `get` operation on `/api/echo` has a required query parameter `msg` whose schema carries `maxLength` 200, which is what makes the bound visible in the schema rather than in the handler); `test_echo_openapi_response_schema_is_echo_response` (the 200 response of that operation references `#/components/schemas/EchoResponse`, and that component has one required string property `echo`).
  - Directory: backend/tests/integration/
- E2E tests: not warranted. E2E Tests is ENABLED, but no criterion requires navigation or interaction through the UI; no frontend consumes this endpoint, and an E2E test that calls the API directly is a router integration test (`testing_standards.md` Section 5).
  - Directory: e2e/tests/
  - File: none for this feature (it would be `TEST-06_echo_endpoint.spec.ts` if one were warranted)
- UAT scenarios: one Gherkin scenario per criterion plus the 200-character boundary edge case, phrased as HTTP requests and responses, since no UI exists.
  - Directory: e2e/uat/scenarios/

### Criterion coverage
| # | Acceptance Criterion | Covering tier | Test ids | Why not E2E |
|---|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}` | Integration | `test_get_echo_returns_200_with_given_msg`, `test_get_echo_returns_url_decoded_msg` | Verifying it needs no navigation or interaction: it is a router request/response behaviour with no UI consumer. |
| 2 | `GET /api/echo` with no `msg` returns 422, the standard validation response | Integration | `test_get_echo_without_msg_returns_422_validation_error` | Verifying it needs no navigation or interaction: it is a router validation behaviour. |
| 3 | `msg` longer than 200 characters returns 422; bound stated in the schema | Integration | `test_get_echo_with_msg_over_200_chars_returns_422`, `test_get_echo_with_msg_of_exactly_200_chars_returns_200`, `test_echo_openapi_declares_msg_max_length_200` | Verifying it needs no navigation or interaction: it is a validation rule on the router's declared parameter, read from the HTTP response and the OpenAPI schema. |
| 4 | Response body defined by a Pydantic schema in `backend/app/schemas/` | Integration | `test_echo_openapi_response_schema_is_echo_response` | Verifying it needs no navigation or interaction: it is the router's declared response model, read from the OpenAPI schema. |

## Acceptance Test Outline
| # | Acceptance Criterion | E2E Strategy | UAT Scenario Sketch |
|---|---|---|---|
| 1 | `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}` | covered at Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/echo?msg=hello`, Then the status is 200 and the body is `{"echo": "hello"}` |
| 2 | `GET /api/echo` with no `msg` returns 422 | covered at Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/echo` with no query string, Then the status is 422 and the body's `detail` names the missing query parameter `msg` |
| 3 | `msg` over 200 characters returns 422, bound in the schema | covered at Integration, see Criterion coverage | Given the backend is running, When I request `GET /api/echo` with a 201-character `msg`, Then the status is 422 with `string_too_long`; and When the `msg` is exactly 200 characters, Then the status is 200 |
| 4 | Response defined by a Pydantic schema in `backend/app/schemas/` | covered at Integration, see Criterion coverage | Given the backend is running, When I read `/openapi.json`, Then the `/api/echo` 200 response references the `EchoResponse` schema with a string property `echo` |

## Manual verification plan
None of the four criteria is verifiable through the UI: no frontend screen calls `GET /api/echo`. The observable check is the HTTP response and the OpenAPI document, read with `curl` in a terminal (or in a browser address bar for steps that need only a GET), against the backend the compose stack publishes on host port 8010.

Shared prerequisites for every block: Docker running; repository on branch `feature/TEST-06-echo-endpoint` (or `main` once merged); from the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running; a terminal with `curl`.

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
Prerequisites: the shared prerequisites above.
1. In the terminal, run `curl -i "http://localhost:8010/api/echo?msg=hello"` → the first response line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
2. Run `curl -i "http://localhost:8010/api/echo?msg=hello%20world%21"` → `HTTP/1.1 200 OK` with body exactly `{"echo":"hello world!"}` (the encoded space and exclamation mark come back decoded).
3. Open `http://localhost:8010/api/echo?msg=hello` in a browser → the page shows `{"echo":"hello"}`.

### Criterion 2: `GET /api/echo` with no `msg` returns 422, the standard validation response
Prerequisites: the shared prerequisites above.
1. Run `curl -i "http://localhost:8010/api/echo"` → the first response line reads `HTTP/1.1 422 Unprocessable Entity` (never a 500 and never a 200).
2. Read the response body → a JSON object with a `detail` list whose first entry has `"type":"missing"`, `"loc":["query","msg"]` and `"msg":"Field required"`.

### Criterion 3: `msg` longer than 200 characters returns 422, with the bound stated in the schema
Prerequisites: the shared prerequisites above; a shell with `printf` (bash or zsh).
1. Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..201})"` (a `msg` of 201 letters `a`) → `HTTP/1.1 422 Unprocessable Entity`, and the body's first `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"msg":"String should have at most 200 characters"`.
2. Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..200})"` (exactly 200 letters `a`) → `HTTP/1.1 200 OK` and the body is `{"echo":"` followed by the 200 letters and `"}`.
3. Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` → the `msg` parameter is marked required and shows a maximum length of 200; this is the bound read from the declaration, with no length check in the handler.
4. Open `backend/app/routers/echo.py` → `msg` is declared with `Query(max_length=ECHO_MSG_MAX_LENGTH)` and the handler body contains no length comparison and no `HTTPException`.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
Prerequisites: the shared prerequisites above.
1. Open `http://localhost:8010/docs` in a browser, expand `GET /api/echo`, and read its 200 response → the response schema is `EchoResponse` with one string property `echo`.
2. Run `curl -s "http://localhost:8010/openapi.json"` and find the `/api/echo` entry → its 200 response references `#/components/schemas/EchoResponse`.
3. Open `backend/app/schemas/echo.py` → it defines `class EchoResponse(BaseModel)` with `echo: str`; open `backend/app/routers/echo.py` → the route declares `response_model=EchoResponse` and returns `EchoResponse(echo=msg)`, not a dict.
4. From the repository root, run `uv run --directory backend pytest -q tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` → the run passes: its summary line reports no failed or errored test, and the command exits 0.
