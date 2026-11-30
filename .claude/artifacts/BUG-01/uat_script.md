# UAT Script: BUG-01 Server time edge cache

This item has no UI: the observable check is the HTTP response of `GET /api/time`, read with `curl`, plus the test run. Criterion 3 can only be verified on the deployed environment, after merge.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend). The mapping comes from `docker-compose.yml`.
- A terminal with `curl`.
- Criterion 2 only: `uv` installed on the host.
- Criterion 3 only: the merge has been deployed and you know the deployed host name.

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
| 3 | Read the response body | JSON of the form `{"now":"2026-...Z","timezone":"UTC"}`, with `now` ending in `Z` (an explicit UTC offset) | [ ] Pass [ ] Fail |

### Criterion 2: a test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | From the repository root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | The summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 5 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_server_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` | [ ] Pass [ ] Fail |

### Criterion 3: after deploy, the reproduction returns two different values

Cannot be verified locally: there is no edge cache in the local stack. This is a human check on the deployed environment after merge (the item moves to verification). Replace `<deployed-host>` with the real host name.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 6 | Run `curl -si https://<deployed-host>/api/time` | `HTTP/1.1 200`, header `cache-control: no-store` present. If a CDN adds its own cache header such as `x-cache`, it reads as a miss or pass, not a hit | [ ] Pass [ ] Fail |
| 7 | Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` | Two JSON bodies whose `now` values differ by roughly one second | [ ] Pass [ ] Fail |
| 8 | If the two `now` values are identical, mark criterion 3 as failed | Record the response headers of both calls in the verification note | [ ] Pass [ ] Fail |

### Edge case: a POST to the endpoint is rejected

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | Run `curl -si -X POST http://localhost:8010/api/time` | `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 9 (5 local, 3 on the deployed environment, 1 edge case) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
