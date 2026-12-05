# UAT Script: BUG-01 Server time is served stale from the edge cache

No criterion is verifiable through the UI: `/api/time` has no frontend consumer. Each block gives the observable check instead.

## Prerequisites
- Criterion 1: backend running locally (`docker compose up` from the repository root, API on port 8010).
- Criterion 2: backend dependencies installed (`uv sync --directory backend`).
- Criterion 3: the change is merged and deployed; you know the deployed API host (not recorded in the repo yet: `docs/DEVELOPMENT.md` → Test environments has no row).

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
1. [ ] Run `curl -si http://localhost:8010/api/time`. Expected: status line `HTTP/1.1 200 OK`.
2. [ ] Read the response headers. Expected: a line `cache-control: no-store`.
3. [ ] Read the body. Expected: JSON like `{"now":"2026-12-05T10:15:30.123456+00:00","timezone":"UTC"}`, `now` ends in `+00:00`.
4. [ ] Edge case: run `curl -si -X POST http://localhost:8010/api/time`. Expected: `405 Method Not Allowed`.

## Criterion 2: A test asserts the header on the response
1. [ ] From the repository root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py`. Expected: the summary line reports no failed or errored test and the command exits 0.
2. [ ] Open `backend/tests/integration/test_server_time_integration.py`. Expected: `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"`.

## Criterion 3: After deploy, the reproduction returns two different values (deployed environment, human step)
Use GET (`curl -si`); a HEAD request is not what the route serves.
1. [ ] Run `curl -si https://<deployed-host>/api/time` and note the `now` value and the `Cache-Control` header. Expected: 200 and `cache-control: no-store`; no CDN `age:` or `x-cache: HIT` header.
2. [ ] Wait one second.
3. [ ] Run `curl -si https://<deployed-host>/api/time` again. Expected: the `now` value differs from step 1's, and the response again carries `Cache-Control: no-store`.
4. [ ] Repeat steps 1 to 3 once more. Expected: the two `now` values differ again. Identical values mean the edge cache still serves the response and the item is not verified (before the fix the edge cache served the same `now` twice).

## Summary

| Criterion | Steps | Result (Pass/Fail) | Notes |
|---|---|---|---|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1-4 | | |
| 2. A test asserts the header | 1-2 | | |
| 3. Deployed: two different `now` values | 1-4 | | |

Corrections against the plan: the Criterion 3 flow was aligned to the deployed-environment steps (header checked on both responses, GET not HEAD); a POST 405 edge-case step was added to Criterion 1.
