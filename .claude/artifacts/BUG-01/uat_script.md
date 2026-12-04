# UAT script, BUG-01: Server time is served stale from the edge cache

Backend only, no UI. Every step is verified on the HTTP response. Local backend: `http://localhost:8010`.

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

Prerequisites: the stack is up locally (`docker compose up -d --build` from the repo root), backend reachable on `http://localhost:8010`.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8010/api/time` | Status line `HTTP/1.1 200 OK`; headers include `cache-control: no-store` | [ ] | [ ] |
| 1.2 | Read the body of the same response | JSON with `now` ending in `+00:00` (for example `2026-12-04T10:21:05.123456+00:00`) and `"timezone":"UTC"` | [ ] | [ ] |
| 1.3 | Run `curl -si -X POST http://localhost:8010/api/time` (edge case) | Status `405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

Prerequisites: `uv` installed. No PostgreSQL is required for these tests.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` | [ ] | [ ] |

## Criterion 3: After deploy, two requests a second apart return different `now` values

Prerequisites: the merged fix is deployed; you know the deployed API host (`docs/DEVELOPMENT.md` Test environments has no row yet, so ask the deployer for `<deployed-host>`).

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://<deployed-host>/api/time` (a GET; do not use `curl -I`, a HEAD gets 405 from this route); note the `now` value | 200, header `cache-control: no-store` | [ ] | [ ] |
| 3.2 | Wait one second, then run the same `curl` again | 200 with a `now` later than in step 3.1. Two identical values mean the edge cache still serves the response: the defect is not fixed | [ ] | [ ] |
| 3.3 | Optional, where the CDN adds one: read the `age` or `x-cache` header on both responses | No cache hit reported (`age` absent or 0, `x-cache` not `HIT`) | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1, 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed, two calls a second apart differ | 3.1 to 3.3 | [ ] Pass [ ] Fail |

Tester: ____________  Date: ____________
