# UAT script: FEAT-1 Server time endpoint

`GET /api/time` reports the server's current time as `{"now": "<ISO 8601 UTC, +00:00>", "timezone": "UTC"}`. This feature has no UI: every step is checked against the running API or the source.

## Prerequisites

- Repository root checked out on branch `feature/FEAT-1-server-time-endpoint`.
- The stack is up: `docker compose up -d` from the repo root. The backend is published on host port 8010 (`docker-compose.yml`, backend service `"8010:8010"`).
- `curl` and `uv` installed. The test steps in Criterion 4 need no database.
- Mark each step `[x]` when it passes, `[ ]` when it fails, and note the observed value next to a failure.

## Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`

1. [ ] Run `curl -i http://localhost:8010/api/time`.
   Expected: the status line reads `HTTP/1.1 200 OK` and the header `content-type: application/json` is present.
2. [ ] Read the body of the same response.
   Expected: one JSON object with exactly two keys: `now` (a string such as `2026-12-04T15:58:52.123456+00:00`) and `timezone` with the value `"UTC"`.
3. [ ] Open `http://localhost:8010/docs` in a browser.
   Expected: the `time` tag lists `GET /api/time` with response schema `ServerTimeResponse`.

## Criterion 2: `now` is computed per request, UTC with explicit offset, never naive

1. [ ] Run `curl -s http://localhost:8010/api/time`, wait about one second, run it again.
   Expected: the two `now` values differ, and the second is about one second later than the first.
2. [ ] Look at the end of each `now` value.
   Expected: each ends in exactly `+00:00`, never `Z`, and never with no offset at all.
3. [ ] Compare the time part with `date -u` on your machine.
   Expected: they agree to within a few seconds, so the value is UTC and not local time.

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

1. [ ] Open `backend/app/schemas/server_time.py`.
   Expected: it defines `class ServerTimeResponse(BaseModel)` with fields `now` and `timezone`, and its docstring states the `+00:00` choice.
2. [ ] Open `backend/app/routers/server_time.py`.
   Expected: the route declares `response_model=ServerTimeResponse` and returns a `ServerTimeResponse(...)`, with no dict literal built for the body.

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

1. [ ] Run `uv run --directory backend pytest -q tests/unit/test_server_time_schema_unit.py tests/unit/test_main_unit.py tests/integration/test_server_time_integration.py` from the repo root.
   Expected: the run passes: its summary line reports no failed or errored test, and the command exits 0.
2. [ ] Read the test names in `backend/tests/integration/test_server_time_integration.py`.
   Expected: `test_get_time_returns_200_with_now_and_timezone_utc` (shape), `test_get_time_now_ends_with_plus_zero_offset` (offset) and `test_get_time_computes_now_per_request` (freshness) are all present.

## Edge case: a non-GET method is rejected

1. [ ] Run `curl -i -X POST http://localhost:8010/api/time`.
   Expected: the status line reads `HTTP/1.1 405 Method Not Allowed`.

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `now` and `timezone: "UTC"` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Per request, UTC, explicit offset | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Tests cover shape, offset, freshness | 4.1 to 4.2 | [ ] Pass [ ] Fail |
| Edge case: POST returns 405 | E.1 | [ ] Pass [ ] Fail |

Tester: ______________________  Date: ______________  Overall: [ ] Pass [ ] Fail
