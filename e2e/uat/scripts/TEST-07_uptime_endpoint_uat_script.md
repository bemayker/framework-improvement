# UAT script, TEST-07: Uptime endpoint

This endpoint has no UI. Every step runs over HTTP from a terminal against the running stack, or reads the API docs page in a browser. The backend listens on `http://localhost:8010` (docker-compose.yml maps `8010:8010`); the route is `GET /api/uptime`.

## Prerequisites

- [ ] Docker is running and the stack is up: `docker compose up -d --build` from the repo root.
- [ ] The backend container is running and answers on `http://localhost:8010`.
- [ ] `curl` is available in the terminal; `uv` is installed for the test step in Criterion 2.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/uptime` | Status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present | [ ] | [ ] |
| 1.2 | Read the body | One JSON object with exactly two keys: `uptime_seconds` (a number such as `12.84`, not a quoted string) and `started_at` (a string such as `"2026-12-04T22:23:07.123456Z"`) | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime` and note `uptime_seconds` | The value is 0 or greater (for example `30.10`) | [ ] | [ ] |
| 2.2 | Wait about two seconds, run the same command again | `uptime_seconds` is larger than the first value by roughly the time waited (for example `32.15`) | [ ] | [ ] |
| 2.3 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |

## Criterion 3: `started_at` captured once at startup, not recomputed, UTC with explicit offset

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart | `started_at` is character-for-character identical in both responses while `uptime_seconds` grew | [ ] | [ ] |
| 3.2 | Read `started_at` | It ends in `Z` (the ISO 8601 UTC designator), never a bare time with no offset | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, wait until it answers, then run the curl again | `started_at` is now later than before and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | In a browser, open `http://localhost:8010/docs` and expand `GET /api/uptime` | The 200 response shows the `UptimeResponse` schema with `uptime_seconds` (number) and `started_at` (string, date-time) | [ ] | [ ] |
| 4.2 | Open `backend/app/schemas/uptime.py` in the repository | It defines `UptimeResponse` (a Pydantic model) with those two fields | [ ] | [ ] |

## Edge case: other methods are rejected

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 5.1 | Run `curl -s -i -X POST http://localhost:8010/api/uptime` | Status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1, 1.2 | | |
| 2. Non-negative and increasing | 2.1, 2.2, 2.3 | | |
| 3. `started_at` fixed, UTC with offset | 3.1, 3.2, 3.3 | | |
| 4. Pydantic schema | 4.1, 4.2 | | |
| Edge: POST rejected | 5.1 | | |

Overall result: [ ] PASS  [ ] FAIL

Tester: ____________  Date: ____________
