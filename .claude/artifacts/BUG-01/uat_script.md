# UAT Script: BUG-01 Server time is not served stale from the edge cache

No acceptance criterion is verifiable through the UI: `GET /api/time` has no screen, so the observable checks are the response header, the test run, and two requests against the deployed environment, read with `curl`.

## Prerequisites

- Docker and Docker Compose installed and running (criterion 1).
- `uv` installed (criterion 2).
- Repository checked out locally, on branch `feature/BUG-01-server-time-edge-cache` (or, once merged, on `main`).
- No other process bound to host port `8010` (backend).
- A terminal with `curl`.
- Criterion 3 only: the PR is merged and deployed, and the deployed API host is known (`docs/DEVELOPMENT.md` has no row under `## Test environments`, so use the host you were given).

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
| 1 | Run `curl -si http://localhost:8010/api/time` | The first response line reads `HTTP/1.1 200 OK`, a header line `cache-control: no-store` is present, and the JSON body looks like `{"now":"2026-11-30T15:40:12.345678Z","timezone":"UTC"}` with `now` ending in `Z` or `+00:00` | [ ] Pass [ ] Fail |
| 2 | Run the same command a second time | The `cache-control: no-store` header is present again | [ ] Pass [ ] Fail |

### Criterion 2: A test asserts the header on the response

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The run passes: the summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4 | Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_server_time_sets_cache_control_no_store` | It asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response | [ ] Pass [ ] Fail |

### Criterion 3: After deploy, the reproduction returns two different values (deployed environment, human)

Use `curl -si` with GET. Do not use `curl -I`: the route answers HEAD with 405.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Run `curl -si https://<deployed-host>/api/time` and note the `Cache-Control` header and the returned `now` | Status `200`, header `cache-control: no-store`, and a JSON body with a `now` value | [ ] Pass [ ] Fail |
| 6 | Wait at least one second, then run the same `curl -si https://<deployed-host>/api/time` again | Status `200`, header `cache-control: no-store` again, and a `now` value later than the one from step 5 (not served stale from the edge cache) | [ ] Pass [ ] Fail |
| 7 | If steps 5 and 6 both hold, remove the `mayker:to-verify` label from the item | The item may move to done. If the two `now` values are identical, the defect persists and the item stays in `to_verify` | [ ] Pass [ ] Fail |

### Edge case (optional): other methods

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Run `curl -si -X POST http://localhost:8010/api/time` | `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 8 (7 required, 1 optional edge case) |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
