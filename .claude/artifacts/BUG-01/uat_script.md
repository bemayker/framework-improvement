# UAT Script: BUG-01 Server time edge cache

No screen shows server time, so every check below is made against the HTTP response or the test suite.

## Prerequisites

- A checkout of the feature branch `feature/BUG-01-server-time-edge-cache` with `uv` and `curl` installed.
- Criterion 1: the backend is running locally, either `docker compose up` from the repo root or `uv run --directory backend uvicorn app.main:app --port 8000`, reachable at `http://localhost:8000`.
- Criterion 3: the merged build is deployed and you know the deployed API host (substitute it for `{deployed-host}`; this repository names none yet). This criterion cannot be verified locally: no edge cache exists locally. A human runs it after merge.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | In a terminal, run `curl -si http://localhost:8000/api/time` | The status line reads `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the headers of that same output | A line `cache-control: no-store` is present (header names are case-insensitive) | [ ] | [ ] |
| 1.3 | Read the body | JSON with exactly two keys: `now` (a timestamp ending in `Z` or `+00:00`) and `timezone` with the value `UTC` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | A test named `test_get_time_returns_cache_control_no_store` asserts that the `Cache-Control` response header equals `no-store` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Run `curl -si https://{deployed-host}/api/time` and note the `now` value, e.g. `2026-12-05T18:00:00.123456Z` | Status 200 and a `cache-control: no-store` header | [ ] | [ ] |
| 3.2 | Wait one second, then run `curl -si https://{deployed-host}/api/time` again | Status 200, and the `now` value differs from the one noted in step 3.1 | [ ] | [ ] |
| 3.3 | Inspect the response headers of step 3.2 for a CDN cache indicator (`age`, `x-cache`, `cf-cache-status`) | None reports a cache hit: `age` absent or `0`; `x-cache` or `cf-cache-status` not `HIT` | [ ] | [ ] |
| 3.4 | Use GET only for the checks above | A HEAD request is not a GET on this route and does not exercise the fix | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1.1 to 1.3 | [ ] Pass  [ ] Fail |
| 2. A test asserts the header | 2.1 to 2.2 | [ ] Pass  [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1 to 3.4 | [ ] Pass  [ ] Fail |

Tester: ________________  Date: ________________
