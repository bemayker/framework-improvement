# UAT Script: BUG-01 Server time is served stale from the edge cache

No acceptance criterion is verifiable through the UI: no frontend consumes `GET /api/time`, so the observable checks are the HTTP response (read with `curl`) and the test run.

## Prerequisites

- Docker and Docker Compose installed and running (criterion 1).
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- Host port `8010` (backend) free; it comes from `docker-compose.yml`.
- A terminal with `curl`.
- `uv` installed and backend dependencies synced with `uv sync --directory backend` (criterion 2).
- Criterion 3 only: this change merged and deployed, and the deployed host known (replace `deployed-host` below).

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
| 1 | Run `curl -si http://localhost:8010/api/time` | The status line reads `HTTP/1.1 200 OK`, the headers include `cache-control: no-store`, and the body looks like `{"now":"2026-12-08T10:04:19.123456+00:00","timezone":"UTC"}` with a `+00:00` offset | [ ] Pass [ ] Fail |
| 2 | Run `curl -si -X POST http://localhost:8010/api/time` (edge case) | The status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

### Criterion 2: A test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | From the repo root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts the response's `Cache-Control` header equals `no-store` | [ ] Pass [ ] Fail |

### Criterion 3: After deploy, the reproduction returns two different values

This cannot be checked locally, because there is no edge cache locally.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Run `curl -si https://deployed-host/api/time` and note the `now` value | Status 200, header `cache-control: no-store` present (any CDN cache-status header reads a miss or bypass, not a hit) | [ ] Pass [ ] Fail |
| 6 | Wait one second, then run `curl -s https://deployed-host/api/time` again | The `now` value is later than the one noted in step 5, by about one second | [ ] Pass [ ] Fail |
| 7 | Repeat steps 5 and 6 once more | Again two different `now` values; identical values on any pair is a fail | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 7 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
