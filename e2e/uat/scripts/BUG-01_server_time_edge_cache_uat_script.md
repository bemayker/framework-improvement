# UAT Script: BUG-01 Server time is served stale from the edge cache

None of the acceptance criteria is verifiable through the UI: `GET /api/time` has no frontend consumer, so the observable checks are the response header and body, read with `curl`, and one test run.

## Prerequisites

- Docker and Docker Compose installed and running (criterion 1 and the edge case).
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend), which comes from `docker-compose.yml`.
- A terminal with `curl`.
- Criterion 2 only: `uv` installed on the host.
- Criterion 3 only: the merged fix is deployed and you know the deployed host name.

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
| 1 | Run `curl -s -D - -o /dev/null http://localhost:8010/api/time` | The status line reads `HTTP/1.1 200 OK` and the headers include `cache-control: no-store` | [ ] Pass [ ] Fail |
| 2 | Run `curl -s http://localhost:8010/api/time` | The body is JSON like `{"now":"2026-12-07T12:04:52.123456+00:00","timezone":"UTC"}`, with `now` ending in `+00:00` | [ ] Pass [ ] Fail |

### Criterion 2: A test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | From the repository root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_returns_no_store_cache_control` asserts `response.headers["cache-control"] == "no-store"` | [ ] Pass [ ] Fail |

### Criterion 3: After deploy, the reproduction returns two different values

Verified by a human on the deployed environment (the `to_verify` route). Replace `<deployed-host>` with the real host name.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Run `curl -s -D - https://<deployed-host>/api/time` | The response carries `cache-control: no-store` (the CDN may add its own headers; this one must be present) | [ ] Pass [ ] Fail |
| 6 | Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` | Two JSON bodies whose `now` values differ (the second is about one second later) | [ ] Pass [ ] Fail |
| 7 | Only if the two values in step 6 are identical: record the response headers from step 5 on the item, in particular any `age` or `x-cache: HIT` header | The item stays unverified until the values differ | [ ] Pass [ ] Fail |

### Edge case: a non-GET method

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Run `curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8010/api/time` | Prints `405` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 8 (step 7 applies only when step 6 fails) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
