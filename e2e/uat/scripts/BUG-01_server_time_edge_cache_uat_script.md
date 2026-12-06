# UAT Script: BUG-01 Server time is served stale from the edge cache

Criterion 3 is deployed-only: there is no edge cache locally. Use GET (`curl -si`), never HEAD (`curl -I`): the route answers HEAD with 405.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the stack is running locally (`docker compose up -d --build` from the repository root), the backend answering on `http://localhost:8010`.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8010/api/time` | The status line reads `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the response headers of that output | A line `cache-control: no-store` is present (header names may print in lower case) | [ ] | [ ] |
| 1.3 | Read the body of that output | JSON with exactly two keys: `now` (for example `2026-12-06T10:15:30.123456+00:00`, ending in `+00:00`) and `timezone` with the value `UTC` | [ ] | [ ] |
| 1.4 | Run `curl -si -X POST http://localhost:8010/api/time` | The status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: `uv` installed, the repository checked out on this branch.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_returns_cache_control_no_store` asserts the `cache-control` response header equals `no-store` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

Prerequisites: this branch merged and deployed to the environment behind the CDN. No deployed host is recorded in `docs/DEVELOPMENT.md` (Test environments); substitute the real host for `<deployed-host>`.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://<deployed-host>/api/time` (a GET) and note the `now` value and the `Cache-Control` header | Status 200, a `cache-control: no-store` header, and a body with a `now` value | [ ] | [ ] |
| 3.2 | Wait one second, then run `curl -si https://<deployed-host>/api/time` again | Status 200, a `cache-control: no-store` header, and a `now` value different from step 3.1's | [ ] | [ ] |
| 3.3 | Compare the two responses' headers | Neither carries a CDN cache-hit marker (for example `x-cache: HIT` or a growing `age` header); if one does, the CDN is still caching and the check fails | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `Cache-Control: no-store` on GET /api/time | 1.1 to 1.4 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1 to 3.3 | [ ] Pass [ ] Fail |

Tester: ______________  Date: ______________
