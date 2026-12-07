# UAT Script, TEST-10: Footer shows the build commit

Expanded from the plan's Manual verification plan. Plan steps match the built code: the footer renders `data-testid="app-footer"` with `app-version` and `app-commit` spans; no corrections were needed.

## Prerequisites

- Docker Compose stack started with `BUILD_COMMIT=abc1234def5678901234567890abcdef12345678` exported in the shell before `docker compose up -d --build` (compose passes it to the backend).
- Frontend at http://localhost:5183, backend API at http://localhost:8010.
- Frontend dependencies installed (`npm --prefix frontend ci`) for Criterion 3.

## Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:8010/api/version` in the browser. | The JSON shows `"commit": "abc1234def56"` and a `"version"` value, for example `"0.1.0"`. | [ ] | [ ] |
| 1.2 | Open `http://localhost:5183/`. | The landing page shows the `Task Notes` title, the note form and the footer at the bottom. | [ ] | [ ] |
| 1.3 | Read the footer. | It reads `Task Notes v0.1.0 (abc1234)`: the version from step 1.1, then exactly the first 7 characters of the commit in parentheses. | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Prerequisites: the stack is running as for Criterion 1.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open `http://localhost:5183/`, open DevTools, Network, set throttling to `Slow 3G` and reload. | While `/api/version` is still pending the footer reads `Task Notes` only, with no `(`, `undefined` or error text. | [ ] | [ ] |
| 2.2 | Stop the backend with `docker compose stop backend` and reload `http://localhost:5183/`. | `/api/version` fails in the Network tab, and the footer reads `Task Notes` only, with no commit, no `undefined`, no `null` and no error message. | [ ] | [ ] |
| 2.3 | Start the backend again without `BUILD_COMMIT` (`unset BUILD_COMMIT` then `docker compose up -d backend`) and reload `http://localhost:5183/`. | `/api/version` returns `"commit": "unknown"` and the footer reads `Task Notes v0.1.0` with no parentheses and no `unknown`. | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

Prerequisites: frontend dependencies installed (`npm --prefix frontend ci`).

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/components/LandingPage.test.tsx src/api/version.test.ts`. | The run passes: its summary line reports no failed or errored test and the command exits 0. | [ ] | [ ] |
| 3.2 | Open `frontend/src/components/AppFooter.test.tsx`. | It contains the tests `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending` and `renders only the app name when the version request fails`. | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1: commit next to the version | 3 | | |
| 2: pending or failure shows no commit | 3 | | |
| 3: component test coverage | 2 | | |
| **Total** | **8** | | |

Tester: ______________  Date: ______________  Overall result: [ ] PASS  [ ] FAIL
