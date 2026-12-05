# UAT Script: FEAT-1 Server time endpoint

No criterion is verifiable through the application's UI: no frontend page calls `GET /api/time`. The checks are HTTP responses read with `curl`, plus the built-in `/docs` page.

## Prerequisites

- Docker running; repository on branch `feature/FEAT-1-server-time-endpoint`.
- From the repository root, `docker compose up -d --build` has finished and `docker compose ps` shows the `backend` service running (published on host port `8010`, as in `docker-compose.yml`).
- For criterion 4: `uv` installed and `uv sync --directory backend` done. No database is needed for those test files.

## Criterion 1: `GET /api/time` returns 200 with `{"now": "<ISO 8601 UTC with explicit offset>", "timezone": "UTC"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i http://localhost:8010/api/time` | First line reads `HTTP/1.1 200 OK`; `content-type` is `application/json` | [ ] | [ ] |
| 1.2 | Read the body | Exactly two keys, e.g. `{"now":"2026-12-06T10:15:30.123456+00:00","timezone":"UTC"}`; `timezone` is exactly `UTC` | [ ] | [ ] |
| 1.3 | Run `curl -i -X POST http://localhost:8010/api/time` | `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Criterion 2: `now` is computed per request, serialised in UTC with an explicit offset, never naive

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/time; sleep 1; curl -s http://localhost:8010/api/time` | Two JSON bodies print; their `now` values differ, the second about one second later | [ ] | [ ] |
| 2.2 | Look at the end of each `now` value | Each ends in exactly `+00:00`; neither ends in `Z`, neither lacks an offset | [ ] | [ ] |
| 2.3 | Compare `now` with `date -u` on your machine | Hours and minutes match UTC, not your local time zone (a difference under a second is clock skew) | [ ] | [ ] |

## Criterion 3: the response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Open `http://localhost:8010/docs` in a browser | Swagger UI lists `GET /api/time` under the `time` tag | [ ] | [ ] |
| 3.2 | Expand `GET /api/time` and view the 200 response | Schema is named `ServerTimeResponse`, with `now` (string, date-time) and `timezone` (string, only allowed value `UTC`) | [ ] | [ ] |
| 3.3 | Open `backend/app/routers/server_time.py` | Handler returns `ServerTimeResponse(...)`, contains no dict literal; `ServerTimeResponse` is imported from `app.schemas.server_time` | [ ] | [ ] |

## Criterion 4: unit and integration tests cover the shape, the offset and the per-request freshness

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | From the repository root run `uv run --directory backend pytest -q tests/unit/test_server_time_unit.py tests/integration/test_server_time_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 4.2 | Open `backend/tests/unit/test_server_time_unit.py` and `backend/tests/integration/test_server_time_integration.py` | Tests are present for shape (`test_get_time_returns_200_with_now_and_utc_timezone`), offset (`test_get_time_now_ends_with_plus_zero_offset`, `test_server_time_response_serializes_now_with_plus_zero_offset_suffix`) and freshness (`test_get_time_computes_now_per_request`, `test_get_time_two_calls_return_different_now`) | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. 200 with `now` and `timezone` | 1.1 to 1.3 | [ ] Pass [ ] Fail |
| 2. Per-request, UTC, explicit offset | 2.1 to 2.3 | [ ] Pass [ ] Fail |
| 3. Pydantic schema | 3.1 to 3.3 | [ ] Pass [ ] Fail |
| 4. Tests cover shape, offset, freshness | 4.1 to 4.2 | [ ] Pass [ ] Fail |

Overall: [ ] Accepted [ ] Rejected   Tester: ________   Date: ________
