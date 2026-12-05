# UAT script, FEAT-1: Server time endpoint

This item has no UI, so every check is an HTTP or source check.

## Prerequisites

- Branch `feature/FEAT-1-server-time-endpoint` is checked out and backend dependencies are installed (`uv sync --directory backend`).
- Start the backend: `uv run --directory backend uvicorn app.main:app --port 8000`. No database is needed for this endpoint. If you start the stack another way, substitute its backend port in the commands below.

## Criterion 1: `GET /api/time` returns 200 with `{"now": ..., "timezone": "UTC"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -s -i http://localhost:8000/api/time` | Status line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json` | [ ] | [ ] |
| 1.2 | Read the body of the same response | One JSON object with exactly two keys, `now` and `timezone`; `timezone` is the string `UTC` | [ ] | [ ] |
| 1.3 | Run `curl -s -i -X POST http://localhost:8000/api/time` | Status line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: `now` is computed per request, in UTC with an explicit offset, never naive

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8000/api/time` and note `now` | Looks like `2026-12-05T07:11:12.345678+00:00` and ends in exactly `+00:00` (not `Z`, not another offset) | [ ] | [ ] |
| 2.2 | Wait about one second, run the same command again | New `now` also ends in `+00:00` and is about one second later than in step 2.1 | [ ] | [ ] |
| 2.3 | Compare the date and hour in `now` with `date -u` | They match, whatever your local timezone is | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `backend/app/schemas/server_time.py` | Defines `class ServerTimeResponse(BaseModel)` with `now: AwareDatetime`, `timezone: Literal["UTC"]` and a `field_serializer` for `now`; the class docstring states the `+00:00` choice | [ ] | [ ] |
| 3.2 | Open `backend/app/routers/server_time.py` | The handler is declared with `response_model=ServerTimeResponse` and returns `ServerTimeResponse(now=utc_now())`; no dict literal for the body | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/unit/test_main_unit.py` | Summary line reports no failed or errored test; command exits 0 | [ ] | [ ] |
| 4.2 | Run `uv run --directory backend pytest -q tests/integration/test_server_time_integration.py` | Summary line reports no failed or errored test; command exits 0 | [ ] | [ ] |
| 4.3 | Open the three test files | Present: `test_server_time_response_serialises_now_with_plus_zero_offset`, `test_get_time_now_ends_with_plus_zero_offset` (exact `+00:00` suffix), `test_get_time_two_calls_a_second_apart_differ`, `test_get_server_time_reads_clock_on_each_call`, `test_get_time_returns_200_with_now_and_utc_timezone`, `test_create_app_registers_time_route` | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `now` and `timezone` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Per-request, UTC, explicit offset | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.2 | [ ] Pass [ ] Fail |
| 4. Tests cover shape, offset, freshness | 4.1 to 4.3 | [ ] Pass [ ] Fail |

Overall: [ ] Pass [ ] Fail

Tester: ______________  Date: ______________
