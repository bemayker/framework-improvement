# UAT Script: BUG-01 Server time is served stale from the edge cache

No acceptance criterion is verifiable through the UI: the item has no frontend, so the observable check is the HTTP response of `GET /api/time`, read with `curl`. Criterion 3 can only be verified on the deployed environment, because there is no edge cache in front of the local backend.

## Prerequisites

- Docker and Docker Compose installed and running (criterion 1).
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend). The mapping comes from `docker-compose.yml`.
- A terminal with `curl`.
- Criterion 2 only: `uv` installed on the host and the backend dependencies synced (`uv sync --directory backend`).
- Criterion 3 only: the merged fix is deployed to the environment behind the CDN, and you know the deployed host (`{deployed-host}` below).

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
| 2 | Read the response headers in that output | A header line `cache-control: no-store` is present (header names are case-insensitive) | [ ] Pass [ ] Fail |
| 3 | Read the body at the end of the output | JSON of the form `{"now":"2026-12-05T16:42:21.123456+00:00","timezone":"UTC"}`: `now` ends in `+00:00` and `timezone` is exactly `UTC` | [ ] Pass [ ] Fail |
| 4 | Run `curl -si -X POST http://localhost:8010/api/time` (edge case) | The first response line reads `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

### Criterion 2: a test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | From the repository root, run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 6 | Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` | It asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response | [ ] Pass [ ] Fail |

### Criterion 3: after deploy, the reproduction returns two different values

Not verifiable locally (no edge cache in front of the local backend); this is the human `to_verify` step after the merge has deployed. Use `GET` for every request here: this route answers `HEAD` with 405, so `curl -I` is not a valid probe.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Confirm the merged main is deployed to the environment behind the edge cache / CDN | The deployed environment runs the merged fix | [ ] Pass [ ] Fail |
| 8 | Run `curl -si https://{deployed-host}/api/time` | `HTTP/1.1 200` (or the CDN's equivalent status line), and a `cache-control: no-store` header is present in the response the CDN returns | [ ] Pass [ ] Fail |
| 9 | Run `curl -s https://{deployed-host}/api/time; sleep 1; curl -s https://{deployed-host}/api/time` (a few seconds of wait is equally fine) | Two JSON bodies are printed | [ ] Pass [ ] Fail |
| 10 | Compare the two `now` values | They differ, the second later than the first, so the edge did not serve a cached body. Identical values mean the CDN is still caching: record the CDN's own cache header (for example `age` or `x-cache: HIT`) from step 8's output in the verification note | [ ] Pass [ ] Fail |
| 11 | If steps 8 to 10 all passed, remove the `mayker:to-verify` label from the item | The label is gone from BUG-01 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 (4 local HTTP, 2 test, 5 deployed) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
