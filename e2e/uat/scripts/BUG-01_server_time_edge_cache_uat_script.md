# UAT Script: BUG-01 Server time is not served stale from the edge cache

No acceptance criterion is verifiable through the UI: no frontend consumes `GET /api/time`, so the observable checks are the HTTP response and the test run. Criterion 3 can only be verified on the deployed environment, after the fix is merged and deployed.

## Prerequisites

- Criteria 1 and 2: Docker and Docker Compose, `uv`, `curl`, the repository checked out on branch `feature/BUG-01-server-time-edge-cache` (or `main` once merged). Host port `8010` free (backend mapping in `docker-compose.yml`).
- Criterion 3: the fix is merged and deployed, and you know the deployed API host (written `<deployed-host>` below).
- No database is needed by the endpoint or its tests.

## Test Environment Setup

1. From the repository root, run `docker compose up -d --build`.
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -si http://localhost:8010/api/time` | Status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-05T17:04:12.345678Z","timezone":"UTC"}` | [ ] Pass [ ] Fail |
| 2 | Read the `now` value from the body | It ends in `Z` or `+00:00` (an explicit UTC offset, never a bare time), and `timezone` is `UTC` | [ ] Pass [ ] Fail |
| 3 | Run `curl -si -X POST http://localhost:8010/api/time` | Status line `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

### Criterion 2: A test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 5 | Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` | It asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response | [ ] Pass [ ] Fail |

### Criterion 3: After deploy, the reproduction returns two different values

Deployed environment only. Use `GET` (`curl -si` sends GET; do not use `curl -I`, because HEAD is not routed on this endpoint).

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 6 | Run `curl -si https://<deployed-host>/api/time` | `200`, header `cache-control: no-store`; note the `now` value (e.g. `2026-12-05T17:10:00.120000Z`) | [ ] Pass [ ] Fail |
| 7 | Wait one second, then run `curl -si https://<deployed-host>/api/time` again | `200`, header `cache-control: no-store`, and a `now` value different from step 6's, about one second later (e.g. `2026-12-05T17:10:01.140000Z`) | [ ] Pass [ ] Fail |
| 8 | If the CDN adds a cache-status header (for example `cf-cache-status`, `x-cache` or `age`), read it on both responses | It does not report a cache HIT, and `age` is absent or `0` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 8 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
