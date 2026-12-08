# UAT Script: BUG-01 Server time is served stale from the edge cache

## Prerequisites
- Backend running locally: `docker compose up` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`. No database is needed for this route.
- Backend dependencies installed: `uv sync --directory backend`.
- For Criterion 3: the fix is merged and deployed, and you know the deployed host name (`<deployed-host>`).

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass / Fail |
|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line `HTTP/1.1 200 OK` | [ ] Pass [ ] Fail |
| 1.2 | Read the response headers | A line `cache-control: no-store` is present | [ ] Pass [ ] Fail |
| 1.3 | Read the body | JSON like `{"now": "2026-12-08T09:30:00.123456+00:00", "timezone": "UTC"}`, with `now` ending in `+00:00` | [ ] Pass [ ] Fail |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass / Fail |
|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_returns_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` | [ ] Pass [ ] Fail |

## Criterion 3: After deploy, the reproduction returns two different values

Not verifiable locally: there is no edge cache in front of the local API. This is a human check on the deployed environment after merge and deploy.

| # | Step | Expected result | Pass / Fail |
|---|---|---|---|
| 3.1 | Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` | Two JSON bodies are printed | [ ] Pass [ ] Fail |
| 3.2 | Compare the two `now` values | They differ (the second is about one second later) | [ ] Pass [ ] Fail |
| 3.3 | Run `curl -s -D - -o /dev/null https://<deployed-host>/api/time` (a GET printing only headers; the route does not answer HEAD) | Headers include `cache-control: no-store`, and no CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) is present | [ ] Pass [ ] Fail |

## Edge case: other methods are rejected

| # | Step | Expected result | Pass / Fail |
|---|---|---|---|
| E.1 | Run `curl -si -X POST http://localhost:8000/api/time` | Status line `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Cache-Control no-store header | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction | 3.1 to 3.3 | [ ] Pass [ ] Fail |
| Edge case: POST rejected | E.1 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
