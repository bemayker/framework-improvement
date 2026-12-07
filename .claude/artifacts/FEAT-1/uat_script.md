# UAT Script: FEAT-1 Server time endpoint

This feature has no UI. Every check runs against the API with `curl` from a terminal, or against the test suite.

## Prerequisites

- The stack is up: `docker compose up -d --build` from the repo root.
- The backend answers at `http://localhost:8010` (`curl -s http://localhost:8010/api/version` returns a JSON version).
- `uv` is installed (Criterion 4 only; the endpoint needs no database).

## Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8010/api/time` | Status line reads `HTTP/1.1 200 OK` and `content-type: application/json` | [ ] | [ ] |
| 1.2 | Read the body below the headers | A JSON object with exactly two keys: `now` (such as `2026-12-07T22:20:54.123456+00:00`) and `timezone` with the value `"UTC"` | [ ] | [ ] |

## Criterion 2: `now` is computed per request, serialised in UTC with an explicit offset, never naive

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/time` and note `now` | `now` ends with `+00:00`, not with `Z`, and not with no offset | [ ] | [ ] |
| 2.2 | Wait about one second, run the same command again | The new `now` is later than the first by roughly one second | [ ] | [ ] |
| 2.3 | Run `date -u +%Y-%m-%dT%H:%M:%S` and compare with the latest `now` | Date, hour and minute match (the server reports UTC, not the host's local time) | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/time` | The 200 response shows the schema `ServerTimeResponse` with fields `now` (string, date-time) and `timezone` | [ ] | [ ] |
| 3.2 | Open `backend/app/routers/server_time.py` | The handler returns `ServerTimeResponse(...)`, not a dict literal; the class is defined in `backend/app/schemas/server_time.py` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | From the repo root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py tests/integration/test_server_time_integration.py` | The summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 4.2 | Run the same paths with `-v` and read the test names | They include the suffix, freshness and shape tests named in the plan's Criterion coverage table | [ ] | [ ] |

## Edge case: other methods are rejected

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | Run `curl -s -i -X POST http://localhost:8010/api/time` | Status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with now and timezone | 1.1, 1.2 | | |
| 2. Per request, UTC, explicit offset | 2.1 to 2.3 | | |
| 3. Pydantic schema | 3.1, 3.2 | | |
| 4. Unit and integration tests | 4.1, 4.2 | | |
| Edge case: 405 on POST | E.1 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
