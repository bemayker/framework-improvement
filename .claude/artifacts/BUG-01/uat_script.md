# UAT script, BUG-01: Server time is served stale from the edge cache

Backend only, no UI. Every check is a terminal command and its output.

## Prerequisites

- `uv` installed; repo checked out on the BUG-01 branch.
- Criteria 1 and 2: backend running locally (`docker compose up` or `uv run --directory backend uvicorn app.main:app --port 8000`), reachable at `http://localhost:8000`. Criterion 2 needs no database.
- Criterion 3: this fix is deployed, and the deployed API host is known (replace `<deployed-host>` below; `docs/DEVELOPMENT.md` Test environments names none yet).

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line `HTTP/1.1 200 OK` | [ ] | [ ] |
| 1.2 | Read the headers of that output | A line `cache-control: no-store` is present (header names are case-insensitive) | [ ] | [ ] |
| 1.3 | Read the body | JSON `{"now": "...+00:00", "timezone": "UTC"}`; `now` ends in `+00:00` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | From the repo root run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts the `cache-control` header equals `no-store` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values

Cannot be verified locally (no edge cache). Use GET with `curl -si`, never HEAD: this route answers HEAD with 405.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://<deployed-host>/api/time` | Status `200`; the response carries the header `Cache-Control: no-store` | [ ] | [ ] |
| 3.2 | Note the `now` value in the body | A timestamp ending in `+00:00` | [ ] | [ ] |
| 3.3 | Wait a few seconds, then run the same `curl -si https://<deployed-host>/api/time` again | Status `200`; `Cache-Control: no-store` is present | [ ] | [ ] |
| 3.4 | Compare the `now` value of the second response with the first | The second `now` is later than the first (it is not a cached copy) | [ ] | [ ] |
| 3.5 | Inspect the headers of both responses | No CDN cache-hit header (for example `x-cache: HIT` or `cf-cache-status: HIT`) appears | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `Cache-Control: no-store` on `GET /api/time` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. A test asserts the header | 2.1 to 2.2 | [ ] Pass [ ] Fail |
| 3. Deployed reproduction returns two different values | 3.1 to 3.5 | [ ] Pass [ ] Fail |

Tester: ____________ Date: ____________
