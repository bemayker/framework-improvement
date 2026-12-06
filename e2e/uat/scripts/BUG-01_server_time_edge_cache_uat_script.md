# UAT Script: BUG-01 Server time is served stale from the edge cache

None of these criteria can be verified through the UI: the frontend does not call `/api/time`. Each block gives an observable check instead.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the stack is running locally with `docker compose up -d` from the repository root (backend on `http://localhost:8010`).

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -D - http://localhost:8010/api/time` | Status line reads `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the response headers printed above the body | A line `cache-control: no-store` is present (header names may print in lower case) | [ ] | [ ] |
| 1.3 | Read the body | JSON like `{"now":"2026-12-06T08:15:30.123456+00:00","timezone":"UTC"}`: `now` ends in `+00:00`, `timezone` is `UTC` | [ ] | [ ] |
| 1.4 | Run `curl -s -o /dev/null -w "%{http_code}\n" -X POST http://localhost:8010/api/time` (edge case) | Prints `405` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: a checkout of the branch with `uv` installed.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | From the repository root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | A test named `test_get_server_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

Prerequisites: the fix is merged and deployed; you know the deployed host name.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s -D - https://<deployed-host>/api/time` | Status 200 and a `cache-control: no-store` header as served through the CDN (if the CDN strips or rewrites it, stop and record that: the fix did not reach the edge) | [ ] | [ ] |
| 3.2 | Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` | Two JSON bodies print one after the other | [ ] | [ ] |
| 3.3 | Compare the two `now` values | They differ (the second is about one second later). Identical values mean the edge still caches the response and the item fails verification | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Header present | 1.1 to 1.4 | [ ] Pass [ ] Fail |
| 2. Test asserts header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction | 3.1 to 3.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
