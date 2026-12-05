# UAT script, TEST-07: Uptime endpoint

This feature has no UI. Every criterion is verified against the HTTP response of the running backend with `curl` (or a browser tab), plus the backend test files.

## Prerequisites

- Docker is running and the stack is up from the repo root: `docker compose up -d --build`.
- The backend answers on `http://localhost:8010` (the host port `docker-compose.yml` maps for the backend service).
- `curl` and `uv` are installed.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

- [ ] 1.1 Run `curl -i http://localhost:8010/api/uptime`. Expected: the status line reads `HTTP/1.1 200 OK` and the headers include `content-type: application/json`.
- [ ] 1.2 Read the body of that response. Expected: one JSON object with exactly two keys, `uptime_seconds` (a number such as `37.204`, no quotes) and `started_at` (a quoted string such as `2026-12-05T06:16:09.123456+00:00`).
- [ ] 1.3 Run `curl -i -X POST http://localhost:8010/api/uptime`. Expected: the status line reads `405 Method Not Allowed`.

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

- [ ] 2.1 Run `curl -s http://localhost:8010/api/uptime` and note the `uptime_seconds` value, for example `51.880`. Expected: it is 0 or greater.
- [ ] 2.2 Wait about one second, then run `curl -s http://localhost:8010/api/uptime` again. Expected: `uptime_seconds` is larger than the value from step 2.1 by roughly the time you waited (for example `52.913`).
- [ ] 2.3 Run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py`. Expected: the run passes: its summary line reports no failed or errored test and the command exits 0.

## Criterion 3: `started_at` is captured once at application startup, in UTC with an explicit offset

- [ ] 3.1 Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart. Expected: `started_at` is character-for-character identical in both responses, while `uptime_seconds` differs.
- [ ] 3.2 Read `started_at`. Expected: it ends in `+00:00` and its time matches the current UTC time minus `uptime_seconds` (within a second or two).
- [ ] 3.3 Edge case, restart: run `docker compose restart backend`, then wait until `curl -s http://localhost:8010/api/uptime` answers again. Expected: `started_at` is later than the value from step 3.1 and `uptime_seconds` is small (a few seconds), which is how an operator tells a restart from a long-lived process.

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

- [ ] 4.1 Open `backend/app/schemas/uptime.py` and `backend/app/routers/uptime.py`. Expected: the schema file defines `class UptimeResponse(BaseModel)` with `uptime_seconds` and `started_at`, and the router declares `response_model=UptimeResponse`.
- [ ] 4.2 Open `http://localhost:8010/docs` in a browser and expand `GET /api/uptime`. Expected: the 200 response schema is shown as `UptimeResponse` with `uptime_seconds` (number) and `started_at` (string, date-time).
- [ ] 4.3 Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py`. Expected: the run passes: no failed or errored test on its summary line and the command exits 0.

## Summary

| Criterion | Steps | Result (Pass / Fail) | Notes |
|---|---|---|---|
| 1. 200 with `uptime_seconds` and `started_at` | 1.1 to 1.3 | | |
| 2. `uptime_seconds` non-negative and increasing | 2.1 to 2.3 | | |
| 3. `started_at` captured once, UTC with explicit offset (incl. restart edge case) | 3.1 to 3.3 | | |
| 4. Pydantic schema in `backend/app/schemas/` | 4.1 to 4.3 | | |

Overall result: [ ] Pass  [ ] Fail

Tester: ______________  Date: ______________
