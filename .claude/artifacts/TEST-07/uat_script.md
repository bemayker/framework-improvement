# UAT script, TEST-07: Uptime endpoint

This feature has no UI. Every criterion is verified against the running backend's HTTP API with `curl` in a terminal, and against the unit and integration tests.

## Prerequisites

- Docker is running, and the stack is up from the repo root: `docker compose up -d --build`.
- The backend is published at `http://localhost:8010` (the `8010:8010` mapping in `docker-compose.yml`).
- `curl` and `date` are available in the terminal. `uv` is installed for the test steps.
- No credentials or seeded records are needed: the endpoint touches no database.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | In a terminal, run `curl -i http://localhost:8010/api/uptime` | The status line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json` | [ ] | [ ] |
| 1.2 | Read the body of the same response | One JSON object with exactly two keys: `uptime_seconds` (a number such as `42.137`, no quotes) and `started_at` (a quoted string such as `"2026-12-05T22:18:15.123456+00:00"`) | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` | Two JSON bodies print | [ ] | [ ] |
| 2.2 | Compare the two `uptime_seconds` values | Both are 0 or greater, and the second is larger than the first by roughly 1 (for example `57.31` then `58.32`) | [ ] | [ ] |
| 2.3 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime`, wait about five seconds, then run it again | `started_at` is byte-for-byte identical in both responses while `uptime_seconds` has grown by about five | [ ] | [ ] |
| 3.2 | Read `started_at` | It ends in `+00:00`, and `started_at` plus `uptime_seconds` equals the current UTC time (check with `date -u`) to within a couple of seconds | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, then wait until `curl -s http://localhost:8010/api/uptime` answers again | `started_at` is now later than the value from step 3.1, and `uptime_seconds` is small (a few seconds) | [ ] | [ ] |
| 3.4 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.2 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime` | The 200 response's schema is shown as `UptimeResponse` with `uptime_seconds` (number) and `started_at` (string) | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1, 1.2 | [ ] Pass [ ] Fail |
| 2. Non-negative and increasing | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Captured once, UTC with explicit offset | 3.1 to 3.4 | [ ] Pass [ ] Fail |
| 4. Pydantic schema in `backend/app/schemas/` | 4.1, 4.2 | [ ] Pass [ ] Fail |

Tester: ____________________  Date: ____________________  Overall: [ ] Pass [ ] Fail
