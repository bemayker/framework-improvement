# UAT Script: TEST-06 Echo endpoint

`GET /api/echo?msg={text}` returns the text it was given.

## Prerequisites

- The backend runs locally: `docker compose up` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`.
- Base URL is `http://localhost:8000` (substitute the port it actually listens on).
- `curl` and a web browser are available.
- The endpoint needs no database, login or seeded data.

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | In a terminal, run `curl -i "http://localhost:8000/api/echo?msg=hello"` | Status line reads `200 OK` and the body is exactly `{"echo":"hello"}` | [ ] | [ ] |
| 1.2 | In a browser, open `http://localhost:8000/api/echo?msg=hello` | The page shows the JSON `{"echo":"hello"}` | [ ] | [ ] |

## Criterion 2: `GET /api/echo` with no `msg` returns 422

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -i "http://localhost:8000/api/echo"` | Status line reads `422 Unprocessable Entity`; body `detail[0]` has `"type": "missing"` and `"loc": ["query", "msg"]`. It is not a 500 and not a 200 | [ ] | [ ] |

## Criterion 3: `msg` longer than 200 characters returns 422, the bound stated in the schema

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8000/api/echo?msg=` in a browser and append exactly 201 letters `a` (paste them from an editor that shows the column count). With `curl -i`, use the same URL | The page shows a JSON body whose `detail[0].type` is `string_too_long` and whose `ctx.max_length` is `200`; with `curl -i` the status line reads `422 Unprocessable Entity` | [ ] | [ ] |
| 3.2 | Repeat with exactly 200 letters `a` | The response is 200 and the body is `{"echo":"aaaa..."}` holding the same 200 characters | [ ] | [ ] |
| 3.3 | Open `http://localhost:8000/docs`, expand `GET /api/echo` and read the `msg` parameter | It is marked required and shows `maxLength: 200`, so the bound is declared rather than checked in the handler | [ ] | [ ] |
| 3.4 | Read `backend/app/routers/echo.py` | The handler body is a single `return EchoResponse(echo=msg)` with no `len(` check, and the parameter declaration reads `Query(max_length=ECHO_MSG_MAX_LENGTH)` | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `http://localhost:8000/docs`, expand `GET /api/echo` and open its `200` response | The response schema is `EchoResponse`, with one field `echo` of type string | [ ] | [ ] |
| 4.2 | Open `backend/app/schemas/echo.py` | It defines `class EchoResponse(BaseModel)` with `echo: str`, and the router's decorator reads `response_model=EchoResponse` | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 1.1, 1.2 | | |
| 2. Missing `msg` returns 422 | 2.1 | | |
| 3. Over 200 characters returns 422 | 3.1 to 3.4 | | |
| 4. Pydantic response schema | 4.1 to 4.3 | | |

Overall result: [ ] PASS [ ] FAIL

Tester: ____________  Date: ____________
