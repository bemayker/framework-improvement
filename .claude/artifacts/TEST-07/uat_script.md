# UAT Script: TEST-07 Uptime endpoint

`GET /api/uptime` reports how long the backend process has been running. No frontend screen shows it, so every step reads the HTTP response with `curl` (or the source tree).

## Prerequisites

- Branch `feature/TEST-07-uptime-endpoint` checked out; Docker running; nothing else bound to host port 8010 (backend) or 5442 (database).
- `curl` and `uv` installed.
- From the repository root run `docker compose up -d --build`, then wait until `docker compose ps` shows the `backend` service running.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i http://localhost:8010/api/uptime` | First response line reads `HTTP/1.1 200 OK`; `content-type` header is `application/json` | [ ] | [ ] |
| 1.2 | Read the response body | JSON object with exactly two keys: `uptime_seconds`, a number such as `37.512903`, and `started_at`, a string such as `2026-12-07T09:45:42.123456+00:00` | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

Prerequisite: the stack from above is still up.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` | Two JSON bodies print one after the other | [ ] | [ ] |
| 2.2 | Compare the two `uptime_seconds` values | Both are 0 or greater; the second is larger than the first by roughly 1 (for example `41.20` then `42.21`) | [ ] | [ ] |
| 2.3 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset

Prerequisite: the stack from above is still up.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart | `started_at` is byte-for-byte identical in both bodies while `uptime_seconds` grew | [ ] | [ ] |
| 3.2 | Look at the end of the `started_at` value | It ends in `+00:00` (explicit UTC offset, not `Z`, not a bare local time) and is the moment the backend container started, in UTC | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, wait until `docker compose ps` shows it running, then run `curl -s http://localhost:8010/api/uptime` | `started_at` holds a later timestamp than in step 3.1 and `uptime_seconds` is small (a few seconds) | [ ] | [ ] |
| 3.4 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_main_unit.py` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisite: the stack from above is still up.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.2 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` | The 200 response's schema is shown as `UptimeResponse` with the two fields | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py` | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] | [ ] |

## Edge case: a method other than GET is refused

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | Run `curl -i -X POST http://localhost:8010/api/uptime` | The first response line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with both fields | 1.1, 1.2 | | |
| 2. Non-negative and increasing | 2.1, 2.2, 2.3 | | |
| 3. Captured once, UTC with offset | 3.1, 3.2, 3.3, 3.4 | | |
| 4. Pydantic schema | 4.1, 4.2, 4.3 | | |
| Edge case: POST refused | E.1 | | |

Overall result: [ ] PASS  [ ] FAIL

Tester: ____________  Date: ____________
