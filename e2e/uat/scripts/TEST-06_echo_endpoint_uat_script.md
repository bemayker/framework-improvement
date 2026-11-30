# UAT Script: TEST-06 Echo endpoint

This feature has no UI. Every check is an HTTP request to the running backend, made from a terminal or a browser address bar.

## Prerequisites

- The stack is up: `docker compose up -d --build` at the repo root.
- The base URL is `http://localhost:8010` (the backend port `docker-compose.yml` publishes). If the handover rebuilt the stack on other ports, use the backend port its run record names.
- `http://localhost:8010/api/version` answers 200.
- `curl` and `python3` are available in the terminal.

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `curl -i "http://localhost:8010/api/echo?msg=hello"` | Status line `HTTP/1.1 200 OK`; body exactly `{"echo":"hello"}` | [ ] | [ ] |
| 1.2 | Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser | The page shows `{"echo":"hello world"}` (the URL-encoded space comes back decoded) | [ ] | [ ] |

## Criterion 2: `GET /api/echo` with no `msg` returns 422

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `curl -i "http://localhost:8010/api/echo"` | Status line `HTTP/1.1 422 Unprocessable Entity` (not 500, not 200); body is a `detail` list whose entry has `"type":"missing"` and `"loc":["query","msg"]` | [ ] | [ ] |

## Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Run `curl -i "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"` | Status 422; the `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}` | [ ] | [ ] |
| 3.2 | Run `curl -i "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*200)')"` | Status 200; body is `{"echo":"` followed by exactly 200 `a` characters and `"}` | [ ] | [ ] |
| 3.3 | Open `backend/app/routers/echo.py`, then `backend/app/schemas/echo.py` | The handler has no length check (no `len(`, no `if`, no `HTTPException`); in the schema `msg` is declared with `max_length` set to `ECHO_MSG_MAX_LENGTH`, which is `200` | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 4.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` | The 200 response's schema is `EchoResponse` with one required string property `echo` | [ ] | [ ] |
| 4.2 | Open `backend/app/routers/echo.py` | The route declares `response_model=EchoResponse` and returns `EchoResponse(...)`, not a dict literal | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. msg echoed back | 1.1, 1.2 | [ ] Pass  [ ] Fail |
| 2. missing msg returns 422 | 2.1 | [ ] Pass  [ ] Fail |
| 3. msg over 200 characters returns 422 | 3.1, 3.2, 3.3 | [ ] Pass  [ ] Fail |
| 4. response defined by a Pydantic schema | 4.1, 4.2, 4.3 | [ ] Pass  [ ] Fail |

Tester: ____________  Date: ____________  Overall: [ ] Pass  [ ] Fail
