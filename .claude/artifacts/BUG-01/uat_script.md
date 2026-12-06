# UAT Script: BUG-01 Server time is not served stale from the edge cache

No UI is involved; every check is a terminal command.

## Prerequisites
- Criteria 1 and 2: a checkout of this branch with backend dependencies installed (`uv sync --directory backend`). For criterion 1, start the backend: `uv run --directory backend uvicorn app.main:app --port 8000` (no database needed for this endpoint).
- Criterion 3: the merged change is deployed behind the CDN, and you know the deployed host (`<deployed-host>` below). Deployed-only: it cannot be verified locally because there is no edge cache.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line `HTTP/1.1 200 OK`; headers include `cache-control: no-store`; body like `{"now":"2026-12-06T07:03:45.123456+00:00","timezone":"UTC"}` with a real current time ending in `+00:00` | [ ] | [ ] |
| 1.2 | Run `curl -si -X POST http://localhost:8000/api/time` | `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | The run passes: the summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` on a GET to `/api/time` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values (deployed only, human check)

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | On the deployed environment, run `curl -si https://<deployed-host>/api/time` (a GET; HEAD returns 405 on this route) | Status 200; headers include `Cache-Control: no-store`; note the `now` value | [ ] | [ ] |
| 3.2 | Wait two seconds and run the same command again | Status 200 and a `now` later than, and different from, the one noted in 3.1 (not a cached copy) | [ ] | [ ] |
| 3.3 | Inspect the second response's headers | No `Age` header greater than 0 is present | [ ] | [ ] |

If both `now` values are identical, the fix is not effective on the deployed environment: leave the item in verification and report both responses' headers (in particular any `Age` or CDN cache-status header).

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Cache-Control: no-store header | 1.1, 1.2 | [ ] Pass [ ] Fail |
| 2. Test asserts the header | 2.1, 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed: two different values | 3.1, 3.2, 3.3 | [ ] Pass [ ] Fail |

Tester: ______  Date: ______
