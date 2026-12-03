# UAT Script: TEST-06 Echo endpoint

This feature has no screen of its own: no frontend consumes `GET /api/echo`. Each criterion is verified in a browser address bar or with `curl` against the running backend, which the compose stack publishes on `http://localhost:8010`.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-06-echo-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend). The mapping comes from `docker-compose.yml`.
- No root `.env` file is required: `docker-compose.yml` carries usable defaults for every variable it substitutes.
- A terminal with `curl`, and a shell that supports `{1..200}` brace expansion (bash or zsh) for the Criterion 3 steps.
- A browser, for the steps that open `http://localhost:8010/...`.
- `uv` installed on the host with the backend dependencies synced (`uv sync --directory backend`), for the final test-run step.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Open `http://localhost:8010/api/version` (or run `curl -s http://localhost:8010/api/version`) until it answers, which shows the backend is up.

## Steps

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/echo?msg=hello` in a browser | The page shows the JSON `{"echo":"hello"}` | [ ] Pass [ ] Fail |
| 2 | Run `curl -i "http://localhost:8010/api/echo?msg=hello"` in a terminal | The first line reads `HTTP/1.1 200 OK` and the body is `{"echo":"hello"}` | [ ] Pass [ ] Fail |
| 3 | Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"` | The body is `{"echo":"hello world"}` (the URL-encoded space comes back decoded) | [ ] Pass [ ] Fail |

### Criterion 2: missing `msg` returns 422

Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `curl -i "http://localhost:8010/api/echo"` | The first line carries status `422` (`HTTP/1.1 422 ...`; the reason phrase after the code depends on the Python version and is not part of the check). The body is a `detail` list whose entry has `"type":"missing"` and `"loc":["query","msg"]`. It is not a 500 and not an empty 200 | [ ] Pass [ ] Fail |

### Criterion 3: `msg` over 200 characters returns 422

Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Run `curl -s -o /dev/null -w "%{http_code}\n" "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..200})"` | Prints `200` (exactly 200 characters is accepted) | [ ] Pass [ ] Fail |
| 6 | Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` | The first line carries status `422`, and the body's `detail` entry has `"type":"string_too_long"` and `"ctx":{"max_length":200}` | [ ] Pass [ ] Fail |
| 7 | Open `backend/app/routers/echo.py` | The handler contains no `len(` check. The bound appears only as `max_length` in `backend/app/schemas/echo.py` (`ECHO_MSG_MAX_LENGTH = 200`, applied through `Field(max_length=...)`) | [ ] Pass [ ] Fail |

### Criterion 4: response body defined by a Pydantic schema

Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Open `http://localhost:8010/docs` in a browser, find `GET /api/echo` and expand it | The operation is listed, and its 200 response shows the schema `EchoResponse` with one string property `echo` | [ ] Pass [ ] Fail |
| 9 | Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py` | The schema file defines `class EchoResponse(BaseModel)` with `echo: str`, and the router returns an `EchoResponse`, not a dict | [ ] Pass [ ] Fail |
| 10 | Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
