# UAT script, BUG-01: Server time is served stale from the edge cache

No UI is involved: every check reads an HTTP response or a test run.

## Prerequisites

- Criterion 1: the stack is running locally (`docker compose up -d` from the repo root), backend on port 8010.
- Criterion 2: backend dependencies installed (`uv sync --directory backend`).
- Criterion 3: the fix is merged and deployed, and you know the deployed API host. Replace `<deployed-host>` with the value from the deployment record (no host is named yet).

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `curl -s -i http://localhost:8010/api/time` | Status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, and a body like `{"now":"2026-12-04T16:44:30.123456Z","timezone":"UTC"}` | [ ] | [ ] |
| 1.2 | Check the `now` value | It ends in `Z` or `+00:00` (explicit UTC offset), never a bare timestamp | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | It contains `test_get_time_returns_cache_control_no_store`, asserting `response.headers["cache-control"] == "no-store"` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

Deployed environment only, nothing caches locally.

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Run `curl -s -i https://<deployed-host>/api/time` | 200, header `cache-control: no-store` present (the CDN may add its own headers; a cache-status header, if present, should not report a hit) | [ ] | [ ] |
| 3.2 | Run `curl -s https://<deployed-host>/api/time; sleep 1; curl -s https://<deployed-host>/api/time` | Two JSON bodies whose `now` values differ by roughly one second. Identical values mean the edge cache still serves the response and the item fails verification | [ ] | [ ] |
| 3.3 | Repeat step 3.2 once more | Again two different `now` values (rules out a lucky cache expiry) | [ ] | [ ] |
| 3.4 | When 3.1 to 3.3 pass, remove the `mayker:to-verify` tag from the ClickUp task | Tag removed | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1.1, 1.2 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1, 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1 to 3.4 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
