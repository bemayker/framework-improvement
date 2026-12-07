# UAT Script: TEST-08 Footer shows the app version from the backend

## Prerequisites

- Docker and Node installed; dependencies installed with `npm --prefix frontend install`.
- Stack started from the repo root: `docker compose up -d --build`.
- Backend answers on http://localhost:8010, frontend on http://localhost:5183.
- `backend/pyproject.toml` has `version = "0.1.0"`; `frontend/package.json` has `"version": "0.0.0"`.
- Footer elements carry `data-testid="app-footer"` and `data-testid="app-version"`.

## Criterion 1: The footer renders the version string on the landing page

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open http://localhost:5183/ in a browser | The landing page shows the heading "Task Notes" and the note form | [ ] | [ ] |
| 1.2 | Scroll to the bottom of the page | The footer reads exactly `Task Notes v0.1.0` | [ ] | [ ] |

## Criterion 2: The version comes from the backend at runtime, not from package.json

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open http://localhost:8010/api/version | The browser shows `{"version":"0.1.0"}` | [ ] | [ ] |
| 2.2 | Open http://localhost:5183/ | The footer reads `Task Notes v0.1.0`, not `Task Notes v0.0.0` | [ ] | [ ] |
| 2.3 | Open the browser developer tools Network tab and reload http://localhost:5183/ | One request to `http://localhost:8010/api/version` with status 200 is listed | [ ] | [ ] |

## Criterion 3: When the version cannot be resolved, the footer renders without it

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `docker compose stop backend` from the repo root | The command reports the backend container stopped | [ ] | [ ] |
| 3.2 | Reload http://localhost:5183/ | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or gap; the heading and note form still render | [ ] | [ ] |
| 3.3 | Run `docker compose start backend`, wait until http://localhost:8010/api/version answers, then reload http://localhost:5183/ | The footer reads `Task Notes v0.1.0` again | [ ] | [ ] |

## Criterion 4: A component test asserts both paths

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` from the repo root | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 4.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `renders the version the backend reports, not the frontend package version` and `renders only the app name when the version request fails` | [ ] | [ ] |

## Criterion 5: GET /api/version returns the backend's version

Not a UI behaviour; observable checks instead.

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 5.1 | Run `curl -s http://localhost:8010/api/version` with the stack running | It prints `{"version":"0.1.0"}` | [ ] | [ ] |
| 5.2 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` with the database from Backing Services available | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer renders the version | 1.1 to 1.2 | | |
| 2. Version from the backend at runtime | 2.1 to 2.3 | | |
| 3. Footer without version when unresolved | 3.1 to 3.3 | | |
| 4. Component test covers both paths | 4.1 to 4.2 | | |
| 5. GET /api/version returns the version | 5.1 to 5.2 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
