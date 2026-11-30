# UAT Script: FEAT-1 Server time endpoint

None of the criteria is verifiable through the application's own UI: no frontend consumes `GET /api/time`. The observable check is the HTTP response, read with `curl`, plus FastAPI's Swagger UI at `/docs` for criterion 3.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/FEAT-1-server-time-endpoint` (or, once merged, on `main`).
- No other process bound to host port `8010` (the backend's published port, from `docker-compose.yml`).
- A terminal with `curl`, and a browser (criterion 3).
- Criterion 4 only: `uv` installed on the host. `DATABASE_URL` may be unset; these tests need no database.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In a terminal, run `curl -i http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK` and the headers include `content-type: application/json` | [ ] Pass [ ] Fail |
| 2 | Read the response body | A JSON object with exactly two keys, for example `{"now":"2026-11-30T12:47:11.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC` | [ ] Pass [ ] Fail |
| 3 | Compare the `now` value with your own clock in UTC (`date -u` in the same terminal) | The two agree to within a few seconds | [ ] Pass [ ] Fail |

### Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `curl -s http://localhost:8010/api/time` and note the `now` value | It ends with exactly `+00:00`; it does not end with `Z` and is never a bare date-time without an offset | [ ] Pass [ ] Fail |
| 5 | Wait about one second, then run the same command again | The new `now` value differs from the first and is about one second later | [ ] Pass [ ] Fail |
| 6 | Run `curl -i -X POST http://localhost:8010/api/time` | `HTTP/1.1 405 Method Not Allowed`, so only GET serves the time | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | In a browser, open `http://localhost:8010/docs` | The Swagger UI lists `GET /api/time` under the `time` tag | [ ] Pass [ ] Fail |
| 8 | Expand `GET /api/time` and read its `200` response | The schema link names `ServerTimeResponse` | [ ] Pass [ ] Fail |
| 9 | Scroll to the `Schemas` section | `ServerTimeResponse` lists the properties `now` (string, date-time) and `timezone` (the constant `UTC`), and the `now` description states the `+00:00` offset | [ ] Pass [ ] Fail |
| 10 | Open `backend/app/schemas/server_time.py` and `backend/app/routers/server_time.py` in an editor | The schema file defines `class ServerTimeResponse(BaseModel)` and `NOW_UTC_OFFSET_SUFFIX = "+00:00"`; the handler returns `ServerTimeResponse(...)`, not a dict; there is no `backend/app/services/server_time_service.py` | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | From the repository root, run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 12 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The run passes: no failed or errored test on the summary line, exit code 0, and no test in that file is reported as skipped | [ ] Pass [ ] Fail |
| 13 | Open `backend/tests/unit/test_server_time_unit.py` and `backend/tests/integration/test_server_time_integration.py` | There is a test asserting the response keys (shape), one asserting the exact `+00:00` suffix (offset), and one asserting that two calls a second apart differ (freshness) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
