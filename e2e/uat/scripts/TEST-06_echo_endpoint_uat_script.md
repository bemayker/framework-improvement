# UAT Script, TEST-06: Echo endpoint

None of the four criteria is verifiable through the UI: no frontend screen calls `GET /api/echo`. The check is the HTTP response, read with `curl` against the running backend, plus the OpenAPI document and the source.

## Prerequisites

- [ ] On branch `feature/TEST-06-echo-endpoint`.
- [ ] The stack is started from the repository root with `docker compose up -d --build`.
- [ ] `docker compose ps` shows the `backend` service running (published on host port 8010 by `docker-compose.yml`).
- [ ] `curl` is installed. Run the steps in bash or zsh.

## Criterion 1: `GET /api/echo?msg=hello` returns 200 with `{"echo": "hello"}`

1. Run `curl -i "http://localhost:8010/api/echo?msg=hello"`.
   - Expected: the first response line reads `HTTP/1.1 200 OK`.
   - [ ] Pass  [ ] Fail
2. Read the body of that response.
   - Expected: exactly `{"echo":"hello"}`.
   - [ ] Pass  [ ] Fail
3. Run `curl -s "http://localhost:8010/api/echo?msg=hello%20world"`.
   - Expected: the body is `{"echo":"hello world"}`, showing the query string was URL-decoded end to end.
   - [ ] Pass  [ ] Fail

## Criterion 2: `GET /api/echo` with no `msg` returns 422

1. Run `curl -i "http://localhost:8010/api/echo"`.
   - Expected: the status is `422` (the first line reads `HTTP/1.1 422` followed by a reason phrase), not 500 and not 200.
   - [ ] Pass  [ ] Fail
2. Read the body.
   - Expected: a JSON object with a `detail` array whose entry has `"type":"missing"` and `"loc":["query","msg"]`.
   - [ ] Pass  [ ] Fail

## Criterion 3: `msg` longer than 200 characters returns 422, bound stated in the schema

1. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..201})"` (the shell expands it to 201 letters `a`).
   - Expected: status `422`, and the body's `detail` entry has `"type":"string_too_long"`, `"loc":["query","msg"]` and `"ctx":{"max_length":200}`.
   - [ ] Pass  [ ] Fail
2. Run `curl -i "http://localhost:8010/api/echo?msg=$(printf 'a%.0s' {1..200})"` (exactly 200 letters).
   - Expected: `HTTP/1.1 200 OK` with the 200 letters echoed back under `echo`.
   - [ ] Pass  [ ] Fail
3. Open `http://localhost:8010/openapi.json` in a browser (or `curl -s` it) and find `paths` > `/api/echo` > `get` > `parameters` > the `msg` entry.
   - Expected: its `schema` reads `"maxLength":200` and the parameter is `"required":true`. This is the bound stated in the schema.
   - [ ] Pass  [ ] Fail
4. Open `backend/app/routers/echo.py`.
   - Expected: the handler contains no `len(` check; the bound appears only as `Query(max_length=ECHO_MSG_MAX_LENGTH)`.
   - [ ] Pass  [ ] Fail

## Criterion 4: the response body is a Pydantic schema in `backend/app/schemas/`

1. In `http://localhost:8010/openapi.json`, read `paths` > `/api/echo` > `get` > `responses` > `200` > `content` > `application/json` > `schema`.
   - Expected: it is `{"$ref":"#/components/schemas/EchoResponse"}`.
   - [ ] Pass  [ ] Fail
2. Open `backend/app/schemas/echo.py` and `backend/app/routers/echo.py`.
   - Expected: `echo.py` in `schemas/` defines `class EchoResponse(BaseModel)` with the single field `echo: str`; the router returns `EchoResponse(...)`, never a dict literal.
   - [ ] Pass  [ ] Fail
3. Run `uv run --directory backend pytest -q tests/unit/test_echo_unit.py tests/integration/test_echo_integration.py tests/unit/test_main_unit.py`.
   - Expected: the run passes: its summary line reports no failed or errored test and the command exits 0.
   - [ ] Pass  [ ] Fail

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. `?msg=hello` returns 200 with `{"echo": "hello"}` | 1 to 3 | [ ] Pass  [ ] Fail |
| 2. Missing `msg` returns 422 | 1 to 2 | [ ] Pass  [ ] Fail |
| 3. `msg` over 200 characters returns 422, bound in the schema | 1 to 4 | [ ] Pass  [ ] Fail |
| 4. Response body is a Pydantic schema | 1 to 3 | [ ] Pass  [ ] Fail |

Tester: ______________  Date: ______________  Overall: [ ] Pass  [ ] Fail
