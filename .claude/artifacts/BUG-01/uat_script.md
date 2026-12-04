# UAT script, BUG-01: Server time is served stale from the edge cache

Criterion 3 can only be verified on the deployed environment, by a human, after merge and deploy.

## Prerequisites
- Criteria 1 and 2: the stack is running locally (`docker compose up -d` from the repo root), backend on host port 8010, and backend dependencies are installed (`uv sync --directory backend`).
- Criterion 3: the fix is merged and deployed behind the CDN, and you know the deployed host name. Nothing caches locally, so this cannot be seen locally.
- None of the steps has a UI; the observable is the response header and body.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8010/api/time` | Status line `HTTP/1.1 200 OK`, header `cache-control: no-store`, body like `{"now":"2026-12-04T09:30:00.123456+00:00","timezone":"UTC"}` | [ ] | [ ] |
| 1.2 | Run the same command a second time | `cache-control: no-store` is present again and `now` ends in `+00:00` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` and find `test_get_time_sets_cache_control_no_store` | It asserts the response's `Cache-Control` header equals `no-store` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | On the deployed environment, run `curl -si https://<deployed-host>/api/time` and note the `Cache-Control` header and the `now` value | Status 200, the response carries `cache-control: no-store`, and no CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) appears | [ ] | [ ] |
| 3.2 | Wait one second, then run the same GET again | `now` differs from step 3.1 (about one second later) and `cache-control: no-store` is still present; the edge cache no longer serves a stale copy | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. Header on every response | 1.1, 1.2 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1, 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1, 3.2 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
