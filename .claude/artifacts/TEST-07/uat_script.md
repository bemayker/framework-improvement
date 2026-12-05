# UAT Script: TEST-07 Uptime endpoint

No acceptance criterion is verifiable through the UI: no frontend screen consumes `GET /api/uptime`, so every check reads the HTTP response with `curl` from a terminal at the repository root.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-07-uptime-endpoint` (or, once merged, on `main`).
- Host port `8010` (backend) free; the mapping comes from `docker-compose.yml`.
- No root `.env` file is required: `docker-compose.yml` carries defaults for every variable it substitutes.
- A terminal with `curl`.
- Criterion 4 step 3 only: `uv` installed on the host and the backend dependencies synced (`uv sync --directory backend`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up -d --build
   ```
2. Run `docker compose ps` until the `backend` service reports running.

## Steps

### Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -i http://localhost:8010/api/uptime` | The first line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json` | [ ] Pass [ ] Fail |
| 2 | Read the body | A JSON object with exactly two keys, for example `{"uptime_seconds":12.84,"started_at":"2026-12-05T14:45:25.123456+00:00"}`. `uptime_seconds` is a bare number (no quotes) and `started_at` is a quoted date-time string | [ ] Pass [ ] Fail |

### Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

Prerequisites: stack from Criterion 1 still up.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3 | Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` | Two JSON bodies print | [ ] Pass [ ] Fail |
| 4 | Compare the two `uptime_seconds` values | Both are 0 or greater, and the second is larger than the first by about 1 (for example 30.21 then 31.23) | [ ] Pass [ ] Fail |

### Criterion 3: `started_at` is captured once at startup, not per request, and is UTC with an explicit offset

Prerequisites: stack from Criterion 1 still up.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Run `curl -s http://localhost:8010/api/uptime` twice, a few seconds apart | The two `started_at` strings are character-for-character identical while `uptime_seconds` differs. Note this `started_at` | [ ] Pass [ ] Fail |
| 6 | Read `started_at` | It ends in `+00:00` (not `Z`, not a local offset such as `+01:00`, and not missing an offset) | [ ] Pass [ ] Fail |
| 7 | Run `docker compose restart backend`, wait until `docker compose ps` shows it running, then run `curl -s http://localhost:8010/api/uptime` | `started_at` is later than the value noted in step 5, and `uptime_seconds` is small (a few seconds), showing the restart | [ ] Pass [ ] Fail |

Do not expect the OpenAPI document at `/openapi.json` to show `format: date-time` for `started_at`: the custom serializer means it is documented as a plain string. The criterion is about the served value, read in step 6.

### Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Prerequisites: stack from Criterion 1 still up; repository checked out on `feature/TEST-07-uptime-endpoint`.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with fields `uptime_seconds` and `started_at` | [ ] Pass [ ] Fail |
| 9 | Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` entry | Its `get` 200 response schema is `{"$ref": "#/components/schemas/UptimeResponse"}`, and `components.schemas.UptimeResponse` lists `uptime_seconds` and `started_at` as required properties | [ ] Pass [ ] Fail |
| 10 | Run `uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

### Edge case: a non-GET method is rejected

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | Run `curl -i -X POST http://localhost:8010/api/uptime` | `HTTP/1.1 405 Method Not Allowed` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
