# UAT Script: FEAT-1 Server time endpoint

This item has no UI. Every check is an HTTP request against the running backend or a test run, and the observable result is the response status and body.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/FEAT-1-server-time-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend). The mapping comes from `docker-compose.yml`.
- A terminal with `curl` and `date`.
- `uv` installed on the host (steps 6 and 9 only).
- A browser (step 5 only).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
   The `--build` matters: the backend image must contain this branch's `/api/time` and `/api/echo` routers.
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: "UTC"`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -s -i http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK` | [ ] Pass [ ] Fail |
| 2 | Read the body | Exactly two keys, `now` and `timezone`. `timezone` is `"UTC"`. `now` looks like `2026-12-05T10:15:30.123456+00:00` | [ ] Pass [ ] Fail |

### Criterion 2: `now` is computed per request, UTC with explicit offset, never naive

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `curl -s http://localhost:8010/api/time` and note `now`, then wait about one second and run the same command again | The second `now` is later than the first. Both end in `+00:00`, not `Z` and not without an offset | [ ] Pass [ ] Fail |
| 4 | Run `date -u` in the same terminal, right after step 3's second request | The hour and minute match the second `now`: the server reports UTC, not local time | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` | The 200 response names the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone` | [ ] Pass [ ] Fail |
| 6 | Open `backend/app/schemas/server_time.py` and `backend/app/routers/server_time.py` in the repository | `class ServerTimeResponse(BaseModel)` is defined in the schema file, and the router returns it rather than a dict | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

### Criterion 5: `GET /api/echo?msg={text}` returns `{"echo": "<msg>"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"` | Body `{"echo":"hello world"}` | [ ] Pass [ ] Fail |
| 9 | Run `uv run --directory backend pytest -q tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The run passes: no failed or errored test on its summary line, and the command exits 0 | [ ] Pass [ ] Fail |

### Edge cases

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Run `curl -s -o /dev/null -w "%{http_code}" http://localhost:8010/api/echo` (no `msg`) | Prints `422` | [ ] Pass [ ] Fail |
| 11 | Run `curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8010/api/time` | Prints `405` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
