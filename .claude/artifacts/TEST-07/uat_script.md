# UAT Script: TEST-07 Uptime endpoint

No frontend consumes `GET /api/uptime`, so no acceptance criterion is verifiable through the UI. The observable check is the HTTP response itself, read with `curl`, plus the test files that cover each criterion.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-07-uptime-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend), which `docker-compose.yml` publishes.
- No database interaction is needed: the endpoint reads no data. The stack still starts the `db` service, which the backend's startup expects.
- A terminal with `curl`, and a browser for Criterion 4 step 1.
- `uv` installed on the host with the backend dependencies synced (`uv sync --directory backend`), for the test-file steps.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service shows up on port 8010.

## Steps

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In a terminal, run `curl -i http://localhost:8010/api/uptime` | The status line reads `HTTP/1.1 200 OK` and the headers include `content-type: application/json` | [ ] Pass [ ] Fail |
| 2 | Read the response body | A JSON object with exactly two keys, `uptime_seconds` (a number such as `12.84`) and `started_at` (a string such as `2026-11-30T10:46:01.512903+00:00`), and nothing else | [ ] Pass [ ] Fail |
| 3 | Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` (for example `40.21`) | The value is 0 or greater | [ ] Pass [ ] Fail |
| 5 | Wait about one second, then run the same command again | `uptime_seconds` is larger than the first value by at least 1 (for example `41.35`) | [ ] Pass [ ] Fail |
| 6 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/unit/test_uptime_schema_unit.py` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] Pass [ ] Fail |

### Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart, and compare `started_at` | `started_at` is byte-for-byte identical in both responses, while `uptime_seconds` has grown | [ ] Pass [ ] Fail |
| 8 | Read the end of `started_at` | It ends with `+00:00` (not `Z`, and not a local offset such as `+01:00`), and the time is the UTC time the backend container started, not the current time | [ ] Pass [ ] Fail |
| 9 | Run `docker compose restart backend`, wait until `docker compose ps` shows it up, then run `curl -s http://localhost:8010/api/uptime` | `started_at` is later than the value noted in step 7 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process | [ ] Pass [ ] Fail |

### Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` under the `uptime` tag | The 200 response's schema is named `UptimeResponse`, with fields `uptime_seconds` (number, minimum 0) and `started_at` (string, date-time) | [ ] Pass [ ] Fail |
| 11 | Open `backend/app/schemas/uptime.py` in the editor, then `backend/app/routers/uptime.py` | The schema file defines `class UptimeResponse(BaseModel)` with those two fields, and the router declares `response_model=UptimeResponse` | [ ] Pass [ ] Fail |

### Edge case: a non-GET method is rejected

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 12 | Run `curl -i -X POST http://localhost:8010/api/uptime` | The status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
