# UAT Script: BUG-01 Server time endpoint is not cached by the edge

None of the three criteria has a UI: `/api/time` has no frontend surface, so every check below is a terminal check against the HTTP response or a test run.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the backend is running locally (`docker compose up -d` from the repository root, or `uv run --directory backend uvicorn app.main:app --port 8000`). No database is needed for this route.

| # | Step | Expected result | Pass |
|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line reads `HTTP/1.1 200 OK` | [ ] |
| 1.2 | Read the response headers | A line `cache-control: no-store` is present (header names are case-insensitive) | [ ] |
| 1.3 | Read the body | JSON of the shape `{"now":"2026-12-04T17:51:15.123456+00:00","timezone":"UTC"}`, with `now` ending in `+00:00` | [ ] |
| 1.4 | Run `curl -si -X POST http://localhost:8000/api/time` | Status line reads `405 Method Not Allowed` (edge case: only GET is served) | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: backend dependencies installed (`uv sync --directory backend`).

| # | Step | Expected result | Pass |
|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` | It asserts the `cache-control` header equals `no-store` on a `GET /api/time` response | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values (human check, deployed environment only)

Prerequisites: the merged fix is deployed to the environment behind the CDN. Get the deployed host from the operator (`docs/DEVELOPMENT.md` -> Test environments names none yet). Use GET only: a HEAD request answers 405 on this route.

| # | Step | Expected result | Pass |
|---|---|---|---|
| 3.1 | Run `curl -si https://<deployed-host>/api/time` | Status 200 and a `cache-control: no-store` header; note the `now` value | [ ] |
| 3.2 | Wait one second and run the same command again | Status 200 and `cache-control: no-store` again | [ ] |
| 3.3 | Compare the two `now` values | Both responses carry `Cache-Control: no-store` and the two `now` values differ (the second is about one second later). Identical values mean the edge cache is still serving a stored copy: record the response headers (for example `age`, `x-cache`, `cf-cache-status`) and fail the check | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `no-store` header on `GET /api/time` | 1.1 to 1.4 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Two different values after deploy (deployed only) | 3.1 to 3.3 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
