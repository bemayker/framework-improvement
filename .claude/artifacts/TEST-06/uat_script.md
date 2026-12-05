# UAT script, TEST-06: Echo endpoint

This feature has no UI. Every criterion is verified against the HTTP API with curl and a browser, against the backend the compose stack publishes on host port 8010.

## Prerequisites

- Docker is running and you are in the repository root.
- `docker compose up -d --build` has completed and `docker compose ps` shows the `backend` service running.
- `curl` and a web browser are available. The curl commands use brace expansion (`{1..201}`), so run them in bash or zsh.
- Base URL: `http://localhost:8010`.

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

- [ ] **1.1** Run `curl -i "http://localhost:8010/api/echo?msg=hello"`.
  Expected: the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
  Result: Pass / Fail
- [ ] **1.2** Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser.
  Expected: the page shows `{"echo":"hello world"}` (the encoded space is decoded).
  Result: Pass / Fail

## Criterion 2: `GET /api/echo` without `msg` returns 422

- [ ] **2.1** Run `curl -i "http://localhost:8010/api/echo"`.
  Expected: the status line reads `HTTP/1.1 422 Unprocessable Entity` (or `Unprocessable Content`) and the body is a `{"detail": [...]}` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`. It is not a 500 and not an empty 200.
  Result: Pass / Fail

## Criterion 3: `msg` over 200 characters returns 422, bound stated in the schema

- [ ] **3.1** Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..201})"` (201 letters a).
  Expected: `HTTP/1.1 422`, and a `detail` entry with `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
  Result: Pass / Fail
- [ ] **3.2** Run the same command with `{1..200}` (exactly 200 letters a).
  Expected: `HTTP/1.1 200 OK` and the body's `echo` value is the 200 letters.
  Result: Pass / Fail
- [ ] **3.3** Open `backend/app/schemas/echo.py`.
  Expected: `ECHO_MSG_MAX_LENGTH = 200` and `msg` is declared with `Field(max_length=ECHO_MSG_MAX_LENGTH)`.
  Result: Pass / Fail
- [ ] **3.4** Open `backend/app/routers/echo.py`.
  Expected: the handler contains no length check and no `HTTPException`.
  Result: Pass / Fail

## Criterion 4: response body defined by a Pydantic schema in `backend/app/schemas/`

- [ ] **4.1** Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo`.
  Expected: the 200 response's schema is shown as `EchoResponse` with one string field `echo`.
  Result: Pass / Fail
- [ ] **4.2** Open `backend/app/routers/echo.py`.
  Expected: the route declares `response_model=EchoResponse` and returns `EchoResponse(echo=...)`, not a dict literal.
  Result: Pass / Fail
- [ ] **4.3** Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py`.
  Expected: the run passes: its summary line reports no failed or errored test and the command exits 0.
  Result: Pass / Fail

## Summary

| Criterion | Steps | Passed | Failed | Notes |
|---|---|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 1.1, 1.2 | | | |
| 2. 422 without `msg` | 2.1 | | | |
| 3. 422 over 200 characters, bound in the schema | 3.1, 3.2, 3.3, 3.4 | | | |
| 4. Pydantic response schema | 4.1, 4.2, 4.3 | | | |

Overall result: Pass / Fail

Tester: ________________  Date: ________________
