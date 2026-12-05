# UAT Script: BUG-01 Server time is not stored by the edge cache

No UI consumes `GET /api/time`, so every check reads the HTTP response with `curl`. Criterion 3 can only be verified by a human on the deployed environment: locally there is no edge cache.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend), as published by `docker-compose.yml`.
- A terminal with `curl`.
- Criterion 2 only: `uv` installed and backend dependencies synced (`uv sync --directory backend`).
- Criterion 3 only: the merged build is deployed and the deployed host name is known.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In a terminal, run `curl -si http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK` | [ ] Pass [ ] Fail |
| 2 | Read the response headers | A line `cache-control: no-store` is present | [ ] Pass [ ] Fail |
| 3 | Read the response body | Shape `{"now":"2026-12-05T09:10:31.123456+00:00","timezone":"UTC"}`; `now` ends in `+00:00` and `timezone` is `UTC` | [ ] Pass [ ] Fail |
| 4 | Run `curl -si -X POST http://localhost:8010/api/time` (edge case) | Status `405 Method Not Allowed` | [ ] Pass [ ] Fail |
| 5 | Run `curl -s http://localhost:8010/api/time; sleep 1; curl -s http://localhost:8010/api/time` | Two JSON bodies whose `now` values differ (locally nothing caches them, so this is the baseline the deployed check compares against) | [ ] Pass [ ] Fail |

### Criterion 2: A test asserts the header on the response

Prerequisites: backend dependencies synced.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 6 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 7 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts the `cache-control` header equals `no-store` | [ ] Pass [ ] Fail |

### Criterion 3: After deploy, the reproduction returns two different values (human, deployed environment only)

Cannot be verified locally. Replace `<deployed-host>` with the real host name.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Run `curl -si https://<deployed-host>/api/time` | Status 200 and a `cache-control: no-store` header; the CDN adds no cache-hit header (no `age:` greater than 0, no `x-cache: HIT`) | [ ] Pass [ ] Fail |
| 9 | Run `curl -si https://<deployed-host>/api/time; sleep 1; curl -si https://<deployed-host>/api/time` | Both responses carry `Cache-Control: no-store`, and the two `now` values differ by roughly one second. Before the fix the two values were identical because the edge cache served the first response again | [ ] Pass [ ] Fail |
| 10 | Repeat step 9 once more | The values differ again (rules out a one-off cache miss) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 (5 local curl, 2 test, 3 deployed) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
