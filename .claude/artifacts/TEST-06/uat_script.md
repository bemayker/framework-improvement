# UAT Script: TEST-06 Echo endpoint

This item has no UI screen, so every step runs against the backend directly: with `curl` in a terminal, or in a browser address bar (which sends a GET).

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-06-echo-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend) or `5442` (database); both mappings come from `docker-compose.yml`.
- No root `.env` file is required: `docker-compose.yml` carries usable defaults.
- A terminal with `curl` and a POSIX-style shell (bash or zsh, for the `{1..201}` brace expansion in criterion 3).
- A browser (steps 3, 8 and 10).
- `uv` installed on the host with the backend dependencies synced (step 12 only).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `db` service reports healthy and the `backend` service reports running. The backend answers on `http://localhost:8010`.

## Steps

### Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -i "http://localhost:8010/api/echo?msg=hello"` | The status line starts with `HTTP/1.1 200` | [ ] Pass [ ] Fail |
| 2 | Read the body printed below the headers | Exactly `{"echo":"hello"}` | [ ] Pass [ ] Fail |
| 3 | Open `http://localhost:8010/api/echo?msg=hello%20world` in a browser | The page shows `{"echo":"hello world"}`, proving the query string is decoded end to end | [ ] Pass [ ] Fail |

### Criterion 2: `GET /api/echo` with no `msg` returns 422

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `curl -i "http://localhost:8010/api/echo"` | The status line starts with `HTTP/1.1 422` (not 500, not 200) | [ ] Pass [ ] Fail |
| 5 | Read the body | A `detail` list with one entry whose `type` is `missing` and whose `loc` is `["query","msg"]` | [ ] Pass [ ] Fail |

### Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 6 | Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` (a `msg` of 201 letters `a`) | The status line starts with `HTTP/1.1 422`, and the body's `detail` entry has `type` `string_too_long` and `loc` `["query","msg"]` | [ ] Pass [ ] Fail |
| 7 | Run the same command with `{1..200}` (exactly 200 letters, the edge case) | The status line starts with `HTTP/1.1 200` and the body's `echo` value is the 200 letters | [ ] Pass [ ] Fail |
| 8 | Open `http://localhost:8010/docs` and expand `GET /api/echo` | The `msg` parameter is marked required and shows a maximum length of 200, the declared bound | [ ] Pass [ ] Fail |
| 9 | Open `backend/app/routers/echo.py` | The handler body is a single `return EchoResponse(echo=msg)` with no length check, no `if` and no `HTTPException` | [ ] Pass [ ] Fail |

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Open `http://localhost:8010/docs`, expand `GET /api/echo` and look at the 200 response | Its schema is named `EchoResponse` with one string field `echo` | [ ] Pass [ ] Fail |
| 11 | Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py` | The schema file defines `class EchoResponse(BaseModel)` with `echo: str`, and the router declares `response_model=EchoResponse` and returns an `EchoResponse`, not a dict | [ ] Pass [ ] Fail |
| 12 | Run `uv run --directory backend pytest -q tests/unit/test_echo_schema_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
