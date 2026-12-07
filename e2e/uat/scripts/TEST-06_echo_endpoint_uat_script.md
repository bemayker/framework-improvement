# UAT Script: TEST-06 Echo endpoint

Manual walkthrough of `GET /api/echo?msg={text}`. Backend-only: the "UI" is the browser address bar, FastAPI's `/docs` page, and curl.

## Prerequisites

- Stack running from the repository root: `docker compose up -d --build`
- Backend answers on host port 8010 (`docker-compose.yml`)
- A shell with `printf` (bash or zsh) for Criterion 3

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:8010/api/echo?msg=hello` in a browser | Page shows exactly `{"echo":"hello"}` (Firefox may pretty-print as `echo: "hello"`) | [ ] | [ ] |
| 1.2 | Run `curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:8010/api/echo?msg=hello'` | Prints `200` | [ ] | [ ] |
| 1.3 | Open `http://localhost:8010/api/echo?msg=hello%20world` | Page shows `{"echo":"hello world"}`, space decoded and kept | [ ] | [ ] |

## Criterion 2: `GET /api/echo` with no `msg` returns 422

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open `http://localhost:8010/api/echo` in a browser | JSON body whose `detail` has one entry with `"type":"missing"` and `"loc":["query","msg"]`; not an empty body, not an Internal Server Error page | [ ] | [ ] |
| 2.2 | Run `curl -s -o /dev/null -w '%{http_code}\n' 'http://localhost:8010/api/echo'` | Prints `422` | [ ] | [ ] |

## Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s -w '\n%{http_code}\n' "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` | `detail[0]` has `"type":"string_too_long"`, `"loc":["query","msg"]`, `"ctx":{"max_length":200}`; last line is `422` | [ ] | [ ] |
| 3.2 | Run the same command with `{1..200}` in place of `{1..201}` | Body is `{"echo":"aaaa..."}` holding 200 `a` characters; last line is `200` | [ ] | [ ] |
| 3.3 | Open `backend/app/routers/echo.py` and `backend/app/schemas/echo.py` | The handler has no length check (`len(` does not appear); `EchoQuery.msg` is declared with `Field(max_length=ECHO_MSG_MAX_LENGTH)` and `ECHO_MSG_MAX_LENGTH = 200` | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `http://localhost:8010/docs`, find the `echo` section, expand `GET /api/echo` | 200 response schema is `EchoResponse` with one string field `echo`; the `Schemas` list at the bottom includes `EchoResponse` | [ ] | [ ] |
| 4.2 | Open `backend/app/routers/echo.py` | Route declared with `response_model=EchoResponse` and returns `EchoResponse(...)`, no dict literal | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` from the repository root | Run passes: the summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Missing `msg` returns 422 | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. `msg` over 200 characters returns 422 | 3.1 to 3.3 | [ ] Pass [ ] Fail |
| 4. Pydantic response schema | 4.1 to 4.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
