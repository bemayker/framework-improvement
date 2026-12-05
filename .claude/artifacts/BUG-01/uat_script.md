# UAT Script: BUG-01 Server time is served stale from the edge cache

No criterion is verifiable through the UI: the endpoint has no frontend consumer. Each step gives the observable check instead.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the stack is running locally (`docker compose up -d`), backend reachable at `http://localhost:8010` (use the backend port your handover reports if it differs).

1. [ ] Run `curl -si http://localhost:8010/api/time`. Expected: status line `HTTP/1.1 200 OK`. Pass / Fail
2. [ ] Read the response headers of that output. Expected: a line `cache-control: no-store`. Pass / Fail
3. [ ] Read the body of that output. Expected: JSON shaped `{"now":"2026-12-05T10:15:30.123456Z","timezone":"UTC"}`, `now` ends in `Z`, `timezone` is `UTC`. Pass / Fail
4. [ ] Edge case: run `curl -si -X POST http://localhost:8010/api/time`. Expected: status 405. Pass / Fail

## Criterion 2: A test asserts the header on the response

Prerequisites: repository checked out on the branch, `uv` installed.

1. [ ] Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py`. Expected: the run passes, its summary line reports no failed or errored test, and the command exits 0. Pass / Fail
2. [ ] Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store`. Expected: it asserts `response.headers["cache-control"] == "no-store"` on a `GET /api/time` response. Pass / Fail

## Criterion 3: After deploy, the reproduction returns two different values

Deployed only: not reproducible locally (no edge cache). This is the human check on the deployed environment after merge, while the item sits in To verify.

Prerequisites: the merged change is deployed; you know the deployed API host (not yet recorded in `docs/DEVELOPMENT.md` under Test environments).

1. [ ] On the deployed environment, run `curl -si https://<deployed-host>/api/time` and note the `now` value and the `Cache-Control` header. Expected: status 200 and `Cache-Control: no-store` (if the CDN rewrites it, it must not carry a `max-age` above 0). Pass / Fail
2. [ ] Wait one second, then run `curl -si https://<deployed-host>/api/time` again. Pass / Fail
3. [ ] Compare the two `now` values. Expected: they differ, by roughly one second. Before the fix the edge cache served the same `now` value twice. Pass / Fail
4. [ ] Optional: read `age` or `x-cache` headers from step 1. Expected: no `age` header above 0 and no cache-hit marker such as `x-cache: HIT`. Pass / Fail
5. [ ] If both `now` values are identical, the check fails: record it on the item so it is re-opened.

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1 to 4 | Pass / Fail |
| 2. A test asserts the header | 1 to 2 | Pass / Fail |
| 3. Deployed: two different `now` values | 1 to 5 | Pass / Fail |

Tester: ____________  Date: ____________
