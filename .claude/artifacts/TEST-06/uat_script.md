# UAT script, TEST-06: Echo endpoint

This feature has no UI. Every check is made against the running backend with `curl` or a browser address bar.

## Prerequisites

- The stack is running (`docker compose up -d` at the repository root).
- Backend base URL: `http://localhost:8010` (the port `docker-compose.yml` publishes). If a handover rebuild moved the stack to other ports, use the backend port the run record names instead.
- `curl -s http://localhost:8010/api/version` answers 200.
- `python3` on the PATH (Criterion 3 builds long strings).
- The repository checked out on branch `feature/TEST-06-echo-endpoint` (Criteria 3 and 4 open source files).

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

1. [ ] Run `curl -i "http://localhost:8010/api/echo?msg=hello"`.
   Expected: the status line reads `HTTP/1.1 200 OK` and the body is exactly `{"echo":"hello"}`.
   Result: PASS / FAIL
2. [ ] Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser.
   Expected: the page shows `{"echo":"hello world"}`.
   Result: PASS / FAIL

## Criterion 2: `GET /api/echo` with no `msg` returns 422

1. [ ] Run `curl -i "http://localhost:8010/api/echo"`.
   Expected: the status line reads `HTTP/1.1 422 Unprocessable Entity` (or `Unprocessable Content`), and the body is a `detail` list whose first entry has `"type":"missing"` and `"loc":["query","msg"]`. It is not a 500 and not a 200.
   Result: PASS / FAIL

## Criterion 3: `msg` longer than 200 characters returns 422, bound declared in the schema

1. [ ] Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"`.
   Expected: it prints `422`.
   Result: PASS / FAIL
2. [ ] Run `curl -s "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*201)')"`.
   Expected: the body's first `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}`.
   Result: PASS / FAIL
3. [ ] Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(python3 -c 'print("a"*200)')"`.
   Expected: it prints `200` (exactly 200 characters is allowed).
   Result: PASS / FAIL
4. [ ] Open `http://localhost:8010/docs` and expand `GET /api/echo`.
   Expected: the `msg` parameter is marked required and its schema shows `maxLength: 200`, which shows the bound is declared rather than checked in the handler.
   Result: PASS / FAIL
5. [ ] Open `backend/app/routers/echo.py`, then `backend/app/schemas/echo.py`.
   Expected: the handler body contains no length comparison and no `HTTPException`; the bound appears only in `backend/app/schemas/echo.py`.
   Result: PASS / FAIL

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

1. [ ] Open `http://localhost:8010/openapi.json` and find `paths`, `/api/echo`, `get`, `responses`, `200`.
   Expected: its schema is `{"$ref": "#/components/schemas/EchoResponse"}`.
   Result: PASS / FAIL
2. [ ] Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py`.
   Expected: the schema file defines `class EchoResponse(BaseModel)` with the single field `echo: str`, and the router declares `response_model=EchoResponse` and returns an `EchoResponse`, not a dict.
   Result: PASS / FAIL
3. [ ] Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_echo_integration.py` from the repository root.
   Expected: the run passes: its summary line reports no failed or errored test, and the command exits 0.
   Result: PASS / FAIL

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 2 | | |
| 2. Missing `msg` returns 422 | 1 | | |
| 3. Over 200 characters returns 422 | 5 | | |
| 4. Response defined by a Pydantic schema | 3 | | |

Tester: ____________  Date: ____________  Overall: PASS / FAIL
