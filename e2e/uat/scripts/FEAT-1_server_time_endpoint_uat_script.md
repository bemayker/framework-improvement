# UAT Script: FEAT-1 Server time endpoint

No criterion is verifiable through the UI: no frontend consumes `GET /api/time`, so the observable check is the HTTP response, read with `curl` against the compose stack's backend on host port 8010 (`docker-compose.yml`).

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/FEAT-1-server-time-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend).
- A terminal with `curl`.
- Criterion 3, step 3 and criterion 4 only: `uv` installed on the host and backend dependencies synced (`uv sync --directory backend`). No database is needed for the criterion 4 test files.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In a terminal, run `curl -i http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK` and a `content-type: application/json` header is present | [ ] Pass [ ] Fail |
| 2 | Read the response body | A JSON object with exactly two keys, `now` and `timezone`, for example `{"now":"2026-12-07T10:38:55.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC` | [ ] Pass [ ] Fail |

### Criterion 2: `now` is computed per request, serialised in UTC with an explicit offset, never naive

Prerequisites: note the current UTC time with `date -u`.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `curl -s http://localhost:8010/api/time` | The `now` value ends with `+00:00` (not `Z`, and not without an offset), and its date and hour match the `date -u` output, not your local time zone | [ ] Pass [ ] Fail |
| 4 | Run `curl -s http://localhost:8010/api/time; sleep 1; curl -s http://localhost:8010/api/time` | Two bodies print; the second `now` is at least one second later than the first, and both end with `+00:00` | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` | The 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone` (string, `UTC`) | [ ] Pass [ ] Fail |
| 6 | Open `backend/app/schemas/server_time.py` in the editor, then `backend/app/routers/server_time.py` | The schema file defines `class ServerTimeResponse(BaseModel)`; the router declares `response_model=ServerTimeResponse` and returns a `ServerTimeResponse(...)`, not a dict literal | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | From the repository root, run `uv run --directory backend pytest -q tests/unit/test_server_time_schema_unit.py tests/unit/test_server_time_router_unit.py tests/integration/test_server_time_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 8 | Open those three files | The shape tests (`test_server_time_response_dumps_exactly_now_and_timezone`, `test_get_time_returns_200_with_now_and_utc_timezone`), the offset tests (`test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_time_now_has_explicit_utc_offset`) and the freshness tests (`test_get_server_time_reads_clock_on_every_call`, `test_get_time_now_differs_between_calls_a_second_apart`) are all present | [ ] Pass [ ] Fail |

### Edge case: other methods are rejected

Covers the corresponding Gherkin scenario; the plan's walkthrough has no step for it.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | Run `curl -i -X POST http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 9 (8 from the plan's criteria, 1 edge case) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
