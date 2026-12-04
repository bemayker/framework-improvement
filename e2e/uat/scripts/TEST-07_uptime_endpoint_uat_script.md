# UAT script: TEST-07 Uptime endpoint

Manual acceptance script for `GET /api/uptime`. The feature has no UI: every step runs against the HTTP API with `curl` from a terminal, or runs tests.

## Prerequisites

- Docker and Docker Compose are installed, and `curl` is available.
- The stack is running: `docker compose up` from the repository root. The backend is published at `http://localhost:8010` (README.md).
- `uv` is installed for the test steps (they run from the repository root).
- No credentials or seeded records are needed: the endpoint reads no database.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/uptime` | The status line reads `HTTP/1.1 200 OK` and `content-type: application/json` | [ ] | [ ] |
| 1.2 | Read the body of the same response | One JSON object with exactly two keys: `uptime_seconds` holding a number such as `37.512004`, and `started_at` holding a string such as `"2026-12-04T14:58:40.123456+00:00"` | [ ] | [ ] |
| 1.3 | Run `curl -s -i -X POST http://localhost:8010/api/uptime` | The status line reads `405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` | Two JSON objects print | [ ] | [ ] |
| 2.2 | Compare the two `uptime_seconds` values | Both are 0 or greater, and the second is larger than the first by roughly 1 (for example `40.10` then `41.12`) | [ ] | [ ] |
| 2.3 | Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at startup, not recomputed per request, and is UTC with an explicit offset

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime` three times a few seconds apart | `started_at` is the exact same string in all three responses while `uptime_seconds` grows | [ ] | [ ] |
| 3.2 | Read `started_at` | It ends in `+00:00` (not `Z`, and no local offset such as `+01:00`), and the time shown is when you started the stack, in UTC | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, wait until `curl -s http://localhost:8010/api/uptime` answers again | `started_at` is now a later time than in step 3.1 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process | [ ] | [ ] |

## Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.2 | Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` path | Its `get` 200 response schema is `{"$ref": "#/components/schemas/UptimeResponse"}`, and `components.schemas.UptimeResponse.properties` lists `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_uptime_schema_unit.py tests/unit/test_uptime_service_unit.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1 to 1.3 | | |
| 2. Non-negative and increasing | 2.1 to 2.3 | | |
| 3. Captured once, UTC with explicit offset | 3.1 to 3.3 | | |
| 4. Defined by a Pydantic schema | 4.1 to 4.3 | | |

Overall result: [ ] Accepted  [ ] Rejected

Tester: ____________  Date: ____________  Notes: ____________
