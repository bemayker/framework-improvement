# UAT Script: TEST-07 Uptime endpoint

Manual verification of `GET /api/uptime`. No frontend screen consumes the endpoint, so each check reads the HTTP response with `curl` in a terminal, plus source and test files for criterion 4.

## Prerequisites

- Docker and Docker Compose are running.
- The repository is on branch `feature/TEST-07-uptime-endpoint`.
- Nothing else is bound to host port 8010.
- From the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running.
- `uv` is installed (for the test-running steps).

## Criterion 1: `GET /api/uptime` returns 200 with `{"uptime_seconds": <number>, "started_at": "<ISO 8601 UTC>"}`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i http://localhost:8010/api/uptime`. | The first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json`. | [ ] | [ ] |
| 1.2 | Read the response body. | A JSON object with exactly two keys, `uptime_seconds` and `started_at`, for example `{"uptime_seconds":42.8173,"started_at":"2026-12-07T16:52:29.123456+00:00"}`; `uptime_seconds` is an unquoted number and `started_at` is a quoted string. | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is a non-negative number and increases between two calls a second apart

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime` and note the `uptime_seconds` value (for example `42.8173`). | The value is 0 or greater. | [ ] | [ ] |
| 2.2 | Wait about one second, then run `curl -s http://localhost:8010/api/uptime` again. | `uptime_seconds` is greater than the value noted in step 2.1, by roughly one second plus the time it took to type the command. | [ ] | [ ] |
| 2.3 | From the repository root run `uv run --directory backend pytest -q tests/integration/test_uptime_integration.py tests/unit/test_uptime_service_unit.py`. | The run passes: its summary line reports no failed or errored test, and the command exits 0. | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at application startup, not recomputed per request, and is serialised in UTC with an explicit offset

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -s http://localhost:8010/api/uptime` and note `started_at` (for example `2026-12-07T16:52:29.123456+00:00`). | The value ends in `+00:00`, the explicit UTC offset. | [ ] | [ ] |
| 3.2 | Wait about five seconds and run the same command again. | `started_at` is exactly the same string as in step 3.1, while `uptime_seconds` has grown by about five. | [ ] | [ ] |
| 3.3 | Run `docker compose ps backend` and read its status (for example `Up 2 minutes`). | `started_at` lies at or just after the container's start, in UTC (your local clock time minus your UTC offset). | [ ] | [ ] |
| 3.4 | Run `docker compose restart backend`, wait until `docker compose ps backend` shows it running, then run `curl -s http://localhost:8010/api/uptime`. | `started_at` is a new, later timestamp than the one noted in step 3.1, still ending in `+00:00`, and `uptime_seconds` is small (a few seconds): the restart is visible. | [ ] | [ ] |

## Criterion 4: The response body is defined by a Pydantic schema in `backend/app/schemas/`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py`. | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at`. | [ ] | [ ] |
| 4.2 | Open `backend/app/routers/uptime.py`. | The `GET /uptime` route (mounted under the `/api` prefix) declares `response_model=UptimeResponse`, imported from `app.schemas.uptime`. | [ ] | [ ] |
| 4.3 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime`. | The 200 response's schema is named `UptimeResponse` and lists `uptime_seconds` (number) and `started_at` (string, date-time). | [ ] | [ ] |
| 4.4 | From the repository root run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py`. | The run passes: its summary line reports no failed or errored test, and the command exits 0. | [ ] | [ ] |

## Edge case: a non-GET method is refused

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | Run `curl -i -X POST http://localhost:8010/api/uptime`. | The first response line reads `HTTP/1.1 405 Method Not Allowed` and the body has no `uptime_seconds` or `started_at`. | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed | Result |
|---|---|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1 to 1.2 | | | |
| 2. Non-negative and increasing | 2.1 to 2.3 | | | |
| 3. Captured once, UTC with explicit offset | 3.1 to 3.4 | | | |
| 4. Defined by a Pydantic schema | 4.1 to 4.4 | | | |
| Edge case: 405 on non-GET | E.1 | | | |

Tester: ______________  Date: ______________  Overall: [ ] PASS  [ ] FAIL
