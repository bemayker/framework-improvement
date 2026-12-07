# UAT Script: BUG-01 Server time endpoint edge cache

## Prerequisites
- Backend running locally at `http://localhost:8000` (`docker compose up -d` from the repo root, or `uv run --directory backend uvicorn app.main:app --port 8000`).
- Repository checked out on `feature/BUG-01-server-time-edge-cache`, `uv` installed.
- For Criterion 3: the merged fix is deployed and you know the deployed API host (substitute it for `{deployed-host}`).

## Criterion 1: `GET /api/time` responses carry `Cache-Control: no-store`
No UI; the observable check is the response header.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -si http://localhost:8000/api/time` | Status line `HTTP/1.1 200 OK`, a header line `cache-control: no-store`, body like `{"now":"2026-12-07T11:30:05.123456+00:00","timezone":"UTC"}` | [ ] | [ ] |
| 1.2 | Check the body's `now` and `timezone` | `now` ends in `+00:00` (explicit UTC offset); `timezone` is `UTC` | [ ] | [ ] |

## Criterion 2: A test asserts the header on the response

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py tests/unit/test_server_time_service_unit.py` | Summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 2.2 | Open `backend/tests/integration/test_server_time_integration.py` | `test_get_time_sets_cache_control_no_store` asserts `response.headers["cache-control"] == "no-store"` | [ ] | [ ] |

## Criterion 3: After deploy, the reproduction returns two different values
Human check on the deployed environment, after the merge has been deployed.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -si https://{deployed-host}/api/time` | Status 200 and a `cache-control: no-store` header (the CDN passes the origin's directive through) | [ ] | [ ] |
| 3.2 | Run `curl -s https://{deployed-host}/api/time; sleep 1; curl -s https://{deployed-host}/api/time` | Two JSON bodies whose `now` values differ by about one second | [ ] | [ ] |
| 3.3 | Repeat step 3.2 once more | The `now` values differ again; identical values on either run mean the edge cache still serves the response and the criterion fails | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. no-store header | 1.1 to 1.2 | [ ] Pass  [ ] Fail |
| 2. test asserts header | 2.1 to 2.2 | [ ] Pass  [ ] Fail |
| 3. deployed values differ | 3.1 to 3.3 | [ ] Pass  [ ] Fail |

Tester: ____________  Date: ____________
