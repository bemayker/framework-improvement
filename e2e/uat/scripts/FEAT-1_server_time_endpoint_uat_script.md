# UAT script, FEAT-1: Server time endpoint

## Prerequisites

- Repo root is the working directory; dependencies installed: `uv sync --directory backend`.
- Backend running locally: `uv run --directory backend uvicorn app.main:app --port 8000`. No database and no `DATABASE_URL` are needed for this endpoint.
- Tools: `curl`, a browser, `date -u`.
- Base URL used below: `http://localhost:8000`.

## Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`

- [ ] 1.1 Run `curl -s -i http://localhost:8000/api/time`. Expected: status line `HTTP/1.1 200 OK` and `content-type: application/json`.
- [ ] 1.2 Read the body from step 1.1. Expected: one JSON object with exactly two keys, `now` and `timezone`; `timezone` is the string `UTC`.
- [ ] 1.3 Open `http://localhost:8000/api/time` in a browser address bar. Expected: the same two-key JSON object is shown.

## Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive

- [ ] 2.1 Run `curl -s http://localhost:8000/api/time`, wait about one second, run it again. Expected: two bodies are printed.
- [ ] 2.2 Compare the two `now` values. Expected: the second is about one second later than the first; they are not equal.
- [ ] 2.3 Look at the end of each `now` value. Expected: each ends in `+00:00` exactly (not `Z`, not a bare time without offset).
- [ ] 2.4 Compare the hour in `now` with `date -u`. Expected: they match (the value is UTC, not the machine's local time).

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

- [ ] 3.1 Open `http://localhost:8000/docs` in a browser. Expected: the Swagger page lists `GET /api/time` under the `time` tag.
- [ ] 3.2 Expand `GET /api/time` and look at the 200 response. Expected: its schema is named `ServerTimeResponse`, with `now` and `timezone` shown as strings.
- [ ] 3.3 Open `backend/app/schemas/server_time.py`. Expected: it defines `class ServerTimeResponse(BaseModel)`, and `backend/app/routers/server_time.py` returns a `ServerTimeResponse`, never a dict literal.

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

- [ ] 4.1 From the repo root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` (test paths are relative to `backend`, which `--directory` makes the working directory). Expected: the summary reports no failed or errored test and the command exits 0.
- [ ] 4.2 Open `backend/tests/unit/test_server_time_unit.py`. Expected: it contains `test_server_time_response_serialises_now_with_plus_zero_offset` and `test_get_server_time_reads_clock_on_every_call`.
- [ ] 4.3 Open `backend/tests/integration/test_server_time_integration.py`. Expected: it contains `test_get_time_now_ends_with_plus_zero_offset` and `test_get_time_now_differs_between_calls_a_second_apart`.

## Edge case: non-GET method

- [ ] 5.1 Run `curl -s -i -X POST http://localhost:8000/api/time`. Expected: status line `HTTP/1.1 405 Method Not Allowed`.

## Summary

| Criterion | Steps | Result (Pass/Fail) | Notes |
|---|---|---|---|
| 1. 200 with `now` and `timezone` | 1.1 to 1.3 | | |
| 2. Per request, UTC, explicit offset | 2.1 to 2.4 | | |
| 3. Pydantic schema | 3.1 to 3.3 | | |
| 4. Tests cover shape, offset, freshness | 4.1 to 4.3 | | |
| Edge: POST returns 405 | 5.1 | | |

Tester: ____________  Date: ____________  Overall: [ ] Pass  [ ] Fail
