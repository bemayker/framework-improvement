# UAT script, BUG-01: Server time is served stale from the edge cache

No criterion has a UI. Each check is a response header or a test run.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the backend runs locally (`uv run --directory backend uvicorn app.main:app --port 8000`). No database is needed.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | The status line reads `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the headers of that output | A line `cache-control: no-store` is present | [ ] | [ ] |
| 1.3 | Read the body | JSON with a `now` value ending in `+00:00` and `"timezone":"UTC"` | [ ] | [ ] |
| 1.4 | Run `curl -si -X POST http://localhost:8000/api/time` | The status line reads `405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: the repository is checked out on the branch `feature/BUG-01-server-time-edge-cache`.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open `backend/tests/integration/test_server_time_integration.py` | A test named `test_get_time_returns_200_with_no_store_cache_control` asserts the `cache-control` header equals `no-store` | [ ] | [ ] |
| 2.2 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

This can only be seen on the deployed environment, because locally nothing caches. A human runs it.

Prerequisites: the fix is merged and deployed, and you know the deployed API host (shown as `deployed-host`).

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://deployed-host/api/time` | Status 200 and a `cache-control: no-store` header (an `age:` header, if the CDN adds one, reads 0 or is absent) | [ ] | [ ] |
| 3.2 | Wait one second, then run `curl -s https://deployed-host/api/time` | The `now` value is later than the one from step 3.1, not identical | [ ] | [ ] |
| 3.3 | Repeat steps 3.1 and 3.2 once more | Again two different `now` values. If they are identical, the CDN overrides origin headers: record that on the item instead of marking it verified | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Header on `GET /api/time` | 1.1 to 1.4 | [ ] Pass [ ] Fail |
| 2. Test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed values differ (human) | 3.1 to 3.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
