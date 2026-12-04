# UAT script, TEST-06: Echo endpoint

`GET /api/echo?msg={text}` returns the text it was given. This feature has no UI: every step is a request to the running backend from a terminal (curl) or a browser address bar, or a check of the code.

## Prerequisites

- [ ] Docker is running and the stack is up: `docker compose up -d --build` from the repo root.
- [ ] `curl -i http://localhost:8010/api/version` answers `200` (the backend is published on host port 8010 by `docker-compose.yml`).
- [ ] The branch `feature/TEST-06-echo-endpoint` is the one built and checked out.
- [ ] `python3` and `uv` are available on your PATH (steps 3.1, 3.2 and 4.3).

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i "http://localhost:8010/api/echo?msg=hello"` | Status line `HTTP/1.1 200 OK`; body is exactly `{"echo":"hello"}` | [ ] | [ ] |
| 1.2 | Open `http://localhost:8010/api/echo?msg=hello` in a browser | The page shows the JSON `{"echo":"hello"}` | [ ] | [ ] |

## Criterion 2: `GET /api/echo` with no `msg` returns 422

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -i "http://localhost:8010/api/echo"` | Status line `HTTP/1.1 422 Unprocessable Entity` (never 500, never 200) | [ ] | [ ] |
| 2.2 | Read the body of the response from 2.1 | A `detail` list whose first entry has `"type":"missing"` and `"loc":["query","msg"]` | [ ] | [ ] |

## Criterion 3: `msg` longer than 200 characters returns 422

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(python3 -c 'print("a"*201)')"` (a `msg` of 201 letters `a`) | Status 422; the first `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}` | [ ] | [ ] |
| 3.2 | Run the same command with `"a"*200` (exactly 200 characters) | Status 200; the body's `echo` value is the 200 letters sent | [ ] | [ ] |
| 3.3 | Open `backend/app/routers/echo.py` | The handler body contains no length check; the bound appears only as `Query(max_length=ECHO_MSG_MAX_LENGTH)`, and `ECHO_MSG_MAX_LENGTH = 200` is defined in `backend/app/schemas/echo.py` | [ ] | [ ] |

## Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` | The 200 response shows the `EchoResponse` schema with one string field `echo`; the `msg` parameter is marked required with max length 200 | [ ] | [ ] |
| 4.2 | Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py` | `class EchoResponse(BaseModel)` with the field `echo: str`; the router returns `EchoResponse(echo=msg)`, not a dict | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest tests/unit/test_echo_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 1.1, 1.2 | [ ] Pass [ ] Fail |
| 2. Missing `msg` returns 422 | 2.1, 2.2 | [ ] Pass [ ] Fail |
| 3. `msg` over 200 characters returns 422 | 3.1, 3.2, 3.3 | [ ] Pass [ ] Fail |
| 4. Response defined by a Pydantic schema | 4.1, 4.2, 4.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
