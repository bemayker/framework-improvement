# UAT Script: FEAT-1 Server time endpoint

This is an API-only feature: no criterion is verifiable through the UI, so each check is an HTTP request or a code or test inspection.

## Prerequisites

- Docker running; from the repository root run `docker compose up` (starts the database and the backend).
- The backend answers on http://localhost:8010 (host port 8010, from `docker-compose.yml`).
- `curl` and `date` available in a terminal.
- For Criterion 4 only: uv installed; no database needed for those test files.

## Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: UTC`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `curl -s -i http://localhost:8010/api/time` | Status line `HTTP/1.1 200 OK`; body is one JSON object such as `{"now":"2026-12-06T06:30:10.123456+00:00","timezone":"UTC"}` | [ ] | [ ] |
| 1.2 | Look at the body keys | Exactly two keys, `now` and `timezone`; `timezone` is the string `UTC` | [ ] | [ ] |
| 1.3 | Run `curl -s -o /dev/null -w "%{http_code}" -X POST http://localhost:8010/api/time` | Prints `405` | [ ] | [ ] |

## Criterion 2: `now` is computed per request, UTC with an explicit offset, never naive

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `curl -s http://localhost:8010/api/time`, wait about one second, run it again | The two `now` values differ; the second is later than the first | [ ] | [ ] |
| 2.2 | Read the end of each `now` value | Ends with `+00:00` (not `Z`, never without an offset) | [ ] | [ ] |
| 2.3 | Compare the time part with `date -u` on the same machine | Matches the current UTC time to within a few seconds | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Open http://localhost:8010/docs in a browser and expand `GET /api/time` | The 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone` | [ ] | [ ] |
| 3.2 | Open `backend/app/routers/server_time.py` | The handler is declared with `response_model=ServerTimeResponse` and returns a `ServerTimeResponse`, not a dict; the class lives in `backend/app/schemas/server_time.py` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 4.2 | Read the test names in the two server time files | Shape, `+00:00` offset and per-request freshness each have a named test (the ids in the plan's Criterion coverage table) | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. 200 with `now` and `timezone: UTC` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Per-request UTC time with explicit offset | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Pydantic schema defines the body | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Tests cover shape, offset, freshness | 4.1 to 4.2 | [ ] Pass [ ] Fail |

Tester: ________  Date: ________  Overall: [ ] Pass [ ] Fail
