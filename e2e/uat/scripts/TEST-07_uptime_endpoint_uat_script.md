# UAT script, TEST-07: Uptime endpoint

This feature has no UI. Every check runs against the backend over HTTP from a terminal on the host.

## Prerequisites

- Docker is available and the stack is started from the repository root with `docker compose up -d`.
- The backend is published at `http://localhost:8010`. Confirm with `curl -fsS http://localhost:8010/api/version`, which must answer.
- For Criterion 4 and the test-run steps: the TEST-07 branch is checked out and `uv` is installed.
- No credentials and no seeded records are needed. The endpoint uses no database.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/uptime` | The first line reads `HTTP/1.1 200 OK` and the headers include `content-type: application/json` | [ ] | [ ] |
| 1.2 | Read the body | One JSON object with exactly two keys: `uptime_seconds` (an unquoted number such as `42.17`) and `started_at` (a quoted string such as `"2026-12-03T15:34:37.204118+00:00"`), and nothing else | [ ] | [ ] |
| 1.3 | Open `http://localhost:8010/docs` in a browser | The `uptime` tag lists `GET /api/uptime` with a 200 response. The `started_at` field may be shown as a plain string rather than a date-time (plan assumption A4): that is expected, not a failure | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` | A value of 0 or more | [ ] | [ ] |
| 2.2 | Wait about one second, then run the same command again | The new `uptime_seconds` is greater than the first, by roughly one second plus the wait between your commands | [ ] | [ ] |
| 2.3 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at startup, not recomputed per request, in UTC with an explicit offset

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart, and compare `started_at` | The two strings are character-for-character identical | [ ] | [ ] |
| 3.2 | Read the end of `started_at` | It ends in `+00:00`, and the date and time match the moment the backend container last started, in UTC (compare with `docker compose ps`, which shows how long ago `backend` started) | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, wait until `curl -fsS http://localhost:8010/api/version` answers again, then run `curl -s http://localhost:8010/api/uptime` | `started_at` is later than the value from step 3.1, and `uptime_seconds` has dropped back to a few seconds | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.2 | Open `backend/app/routers/uptime.py` | The `GET /uptime` route (under the `/api` prefix) declares `response_model=UptimeResponse` | [ ] | [ ] |
| 4.3 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Additional check (edge case, added at build time)

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | Run `curl -s -i -X POST http://localhost:8010/api/uptime` | The first line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1 to 1.3 | [ ] Pass  [ ] Fail |
| 2. Non-negative and increasing | 2.1 to 2.3 | [ ] Pass  [ ] Fail |
| 3. Captured once, UTC with explicit offset | 3.1 to 3.3 | [ ] Pass  [ ] Fail |
| 4. Pydantic schema in `backend/app/schemas/` | 4.1 to 4.3 | [ ] Pass  [ ] Fail |
| Edge case, POST returns 405 | E.1 | [ ] Pass  [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass  [ ] Fail
