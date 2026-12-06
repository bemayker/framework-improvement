# UAT Script: BUG-01 Server time is served stale from the edge cache

All checks run in a terminal; `GET /api/time` has no frontend consumer.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: backend running locally, e.g. `uv run --directory backend uvicorn app.main:app --port 8000` (no database needed for this route).

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line reads `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the response headers of that output | A header line `cache-control: no-store` is present | [ ] | [ ] |
| 1.3 | Read the body at the end of the output | JSON like `{"now":"2026-12-06T01:02:03.456789+00:00","timezone":"UTC"}`, with `now` ending in `+00:00` | [ ] | [ ] |
| 1.4 | Run `curl -si -X POST http://localhost:8000/api/time` (edge case) | Status `405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: repository checked out on the feature branch, uv installed.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | From the repository root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | Test `test_get_time_sets_cache_control_no_store` asserts the response header `Cache-Control` equals `no-store` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

Prerequisites: the merged fix is deployed behind its CDN and you know the deployed host name (none is named yet in `docs/DEVELOPMENT.md` under Test environments; use the deployed URL the item refers to). Use a GET: `curl -I` sends HEAD and gets 405 from this route.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://<deployed-host>/api/time` and note the `now` value and the `Cache-Control` header | Status 200 and a `cache-control: no-store` header line | [ ] | [ ] |
| 3.2 | Wait at least one second | n/a | [ ] | [ ] |
| 3.3 | Run `curl -si https://<deployed-host>/api/time` again (or the one-liner `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time`) | The two `now` values differ, the second about one second later | [ ] | [ ] |
| 3.4 | Read any CDN cache-status header in the output (e.g. `cf-cache-status`, `x-cache`, `Age`) | No cache HIT is reported (no `X-Cache: HIT`, no `Age` greater than 0) | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1.1 to 1.4 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1 to 3.4 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass [ ] Fail
