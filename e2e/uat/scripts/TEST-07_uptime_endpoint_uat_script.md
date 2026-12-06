# UAT script, TEST-07: Uptime endpoint

No criterion is verifiable through the UI: no frontend consumes `GET /api/uptime`, so every check reads the HTTP response with `curl` against the compose stack, whose backend is published on host port `8010` (`docker-compose.yml`).

## Prerequisites

- Docker is running.
- The repository is on branch `feature/TEST-07-uptime-endpoint`.
- From the repository root, `docker compose up -d --build` has completed, and `docker compose ps` shows `backend` running and `db` healthy.
- `curl` is available.

Mark each step Pass or Fail in its checkbox.

## Criterion 1: `GET /api/uptime` returns 200 with `uptime_seconds` and `started_at`

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | In a terminal run `curl -i http://localhost:8010/api/uptime` | The first response line reads `HTTP/1.1 200 OK` and the `content-type` header is `application/json` | [ ] | [ ] |
| 1.2 | Read the body | It has exactly two keys: `uptime_seconds`, a number such as `12.84`, and `started_at`, a string such as `"2026-12-06T05:35:43.123456Z"` | [ ] | [ ] |

## Criterion 2: `uptime_seconds` is non-negative and increases between two calls a second apart

Prerequisite: criterion 1 verified, stack still up.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -s http://localhost:8010/api/uptime; sleep 1; curl -s http://localhost:8010/api/uptime` | Two JSON bodies print, one per line | [ ] | [ ] |
| 2.2 | Compare the two `uptime_seconds` values | Both are 0 or greater, and the second is larger than the first by roughly 1 (for example `20.11` then `21.13`) | [ ] | [ ] |

## Criterion 3: `started_at` is captured once at startup and serialised in UTC with an explicit offset

Prerequisite: criterion 2 verified, stack still up.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Look at the two bodies from step 2.1 | `started_at` is character-for-character identical in both | [ ] | [ ] |
| 3.2 | Read the end of `started_at` | It ends in `Z` or `+00:00`, and the time is the backend's start time in UTC (compare with `date -u`: it is earlier than now by about `uptime_seconds`) | [ ] | [ ] |
| 3.3 | Run `docker compose restart backend`, wait until `docker compose ps` shows `backend` running, then run `curl -s http://localhost:8010/api/uptime` | `started_at` is now later than the value from step 3.1, and `uptime_seconds` is small (a few seconds), confirming the mark is taken at startup and not per request | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`

Not a runtime behaviour; the observable checks are the source file, the OpenAPI document and the tests.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `backend/app/schemas/uptime.py` | It defines `class UptimeResponse(BaseModel)` with the fields `uptime_seconds` and `started_at` | [ ] | [ ] |
| 4.2 | Run `curl -s http://localhost:8010/openapi.json` and find the `/api/uptime` path | Its GET `200` response schema references `#/components/schemas/UptimeResponse` | [ ] | [ ] |
| 4.3 | From the repository root run `uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py tests/unit/test_main_unit.py` | The summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Edge case: other methods are refused

Added at build time: the plan's API Contract names 405 as the endpoint's only error case, but its Manual verification plan has no step for it.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| E.1 | Run `curl -i -X POST http://localhost:8010/api/uptime` | The first response line reads `HTTP/1.1 405 Method Not Allowed` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. 200 with both fields | 1.1, 1.2 | | |
| 2. Non-negative and increasing | 2.1, 2.2 | | |
| 3. Fixed per process, UTC with offset | 3.1, 3.2, 3.3 | | |
| 4. Pydantic schema | 4.1, 4.2, 4.3 | | |
| Edge case: POST answers 405 | E.1 | | |

Overall result: [ ] Pass [ ] Fail

Tester: ______________  Date: ______________
