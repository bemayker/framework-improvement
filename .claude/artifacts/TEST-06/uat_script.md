# UAT script, TEST-06: Echo endpoint

No frontend screen calls `GET /api/echo`, so every check reads the HTTP response or the OpenAPI document with `curl` (or a browser address bar for plain GETs) against the backend the compose stack publishes on host port 8010.

## Prerequisites
- [ ] Docker is running.
- [ ] Repository is on branch `feature/TEST-06-echo-endpoint` (or `main` once merged).
- [ ] From the repository root, `docker compose up -d --build` has been run and `docker compose ps` shows the `backend` service running.
- [ ] A terminal with `curl`, and a shell with `printf` (bash or zsh) for Criterion 3.
- [ ] No credentials or seeded records are needed: the endpoint touches no database.

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with body `{"echo": "hello"}`
| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `curl -i "http://localhost:8010/api/echo?msg=hello"` | First line `HTTP/1.1 200 OK`; body exactly `{"echo":"hello"}` | [ ] | [ ] |
| 1.2 | Run `curl -i "http://localhost:8010/api/echo?msg=hello%20world%21"` | `HTTP/1.1 200 OK`; body exactly `{"echo":"hello world!"}` (encoded characters come back decoded) | [ ] | [ ] |
| 1.3 | Open `http://localhost:8010/api/echo?msg=hello` in a browser | The page shows `{"echo":"hello"}` | [ ] | [ ] |

## Criterion 2: `GET /api/echo` with no `msg` returns 422
| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `curl -i "http://localhost:8010/api/echo"` | First line `HTTP/1.1 422 Unprocessable Entity` (never a 500, never a 200) | [ ] | [ ] |
| 2.2 | Read the response body | JSON object with a `detail` list whose first entry has `"type":"missing"`, `"loc":["query","msg"]` and `"msg":"Field required"` | [ ] | [ ] |

## Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema
| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..201})"` (201 letters `a`) | `HTTP/1.1 422 Unprocessable Entity`; first `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"msg":"String should have at most 200 characters"` | [ ] | [ ] |
| 3.2 | Run `curl -i -G "http://localhost:8010/api/echo" --data-urlencode "msg=$(printf 'a%.0s' {1..200})"` (exactly 200 letters `a`) | `HTTP/1.1 200 OK`; body is `{"echo":"` followed by the 200 letters and `"}` | [ ] | [ ] |
| 3.3 | Open `http://localhost:8010/docs` in a browser and expand `GET /api/echo` | The `msg` parameter is marked required and shows a maximum length of 200 | [ ] | [ ] |
| 3.4 | Open `backend/app/routers/echo.py` | `msg` is declared with `Query(max_length=ECHO_MSG_MAX_LENGTH)`; the handler body has no length comparison and no `HTTPException` | [ ] | [ ] |

## Criterion 4: the response body is defined by a Pydantic schema in `backend/app/schemas/`
| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Open `http://localhost:8010/docs`, expand `GET /api/echo`, read its 200 response | Response schema is `EchoResponse` with one string property `echo` | [ ] | [ ] |
| 4.2 | Run `curl -s "http://localhost:8010/openapi.json"` and find the `/api/echo` entry | Its 200 response references `#/components/schemas/EchoResponse` | [ ] | [ ] |
| 4.3 | Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py` | `class EchoResponse(BaseModel)` with `echo: str`; the route declares `response_model=EchoResponse` and returns `EchoResponse(echo=msg)`, not a dict | [ ] | [ ] |
| 4.4 | From the repository root, run `uv run --directory backend pytest -q tests/integration/test_echo_integration.py tests/unit/test_main_unit.py` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Summary
| Criterion | Steps | Result (Pass / Fail) | Notes |
|---|---|---|---|
| 1. 200 with `{"echo": "hello"}` | 1.1 to 1.3 | | |
| 2. Missing `msg` returns 422 | 2.1 to 2.2 | | |
| 3. Over 200 characters returns 422, bound in schema | 3.1 to 3.4 | | |
| 4. Response defined by Pydantic schema | 4.1 to 4.4 | | |

Tester: ____________  Date: ____________  Overall: [ ] Pass  [ ] Fail
