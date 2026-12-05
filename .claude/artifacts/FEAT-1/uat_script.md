# UAT Script: FEAT-1 Server time endpoint

This feature has no UI. Every check is made against the running backend with a terminal and a browser address bar, which is the observable surface. The router has no service layer by design and needs no database to answer.

## Prerequisites

- Repository checked out locally, on branch `feature/FEAT-1-server-time-endpoint` (or, once merged, on `main`).
- The backend running and reachable on the host. Below it is written as `http://localhost:8010`, the port `docker-compose.yml` publishes for the `backend` service; substitute the port your stack publishes if you run it another way.
- A terminal with `curl` and `date`, and a web browser.
- Criterion 4 only: `uv` installed on the host and the backend dependencies synced (`uv sync` in `backend`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` returns 200 with `now` and `timezone: "UTC"`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -i http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json` | [ ] Pass [ ] Fail |
| 2 | Read the response body | It has exactly two keys, `now` and `timezone`, for example `{"now":"2026-12-05T15:40:44.123456+00:00","timezone":"UTC"}`, with `timezone` equal to `UTC` | [ ] Pass [ ] Fail |
| 3 | Open `http://localhost:8010/api/time` in a browser | The same JSON shape is shown | [ ] Pass [ ] Fail |

### Criterion 2: `now` is computed per request, UTC with an explicit offset, never naive

Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `curl -s http://localhost:8010/api/time`, wait about one second, run it again | Two bodies whose `now` values differ, the second later than the first | [ ] Pass [ ] Fail |
| 5 | Look at the end of each `now` value | Each ends in exactly `+00:00` (not `Z`, and not missing an offset) | [ ] Pass [ ] Fail |
| 6 | Compare the `now` value with `date -u` run in the same terminal | The hour and minute match current UTC, not local time | [ ] Pass [ ] Fail |

### Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` | The 200 response's schema is named `ServerTimeResponse`, with fields `now` (string, date-time) and `timezone` | [ ] Pass [ ] Fail |
| 8 | Open `backend/app/schemas/server_time.py` and `backend/app/routers/server_time.py` | The first defines `class ServerTimeResponse(BaseModel)`; the second returns a `ServerTimeResponse`, not a dict literal | [ ] Pass [ ] Fail |

### Criterion 4: unit and integration tests cover shape, offset and freshness

Prerequisites: a checkout of the feature branch with backend dependencies installed (`uv`).

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | From the repository root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 10 | Read the test names in `backend/tests/unit/test_server_time_unit.py` and `backend/tests/integration/test_server_time_integration.py` | There is a test asserting the exact `+00:00` suffix, one asserting the key set and `timezone`, and one asserting two calls differ | [ ] Pass [ ] Fail |

### Edge case: a non-GET method is rejected

Covers the corresponding Gherkin scenario. Prerequisites: as Criterion 1.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | Run `curl -i -X POST http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 405 Method Not Allowed` and the body carries no `now` field | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 (10 from the acceptance criteria, 1 edge case) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
