# UAT Script, TEST-10: Footer shows the build commit

## Prerequisites
- The stack is up with `docker compose up -d` from the repo root; frontend at `http://localhost:5183`, backend at `http://localhost:8010`.
- Frontend dependencies installed (`npm --prefix frontend install`), for Criterion 3.
- A browser with DevTools, for Criterion 2 step 3.

## Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | From the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` | The backend container is recreated | [ ] | [ ] |
| 1.2 | Run `curl -s http://localhost:8010/api/version` | Prints `{"version":"0.1.0","commit":"0123456789ab"}` | [ ] | [ ] |
| 1.3 | Open `http://localhost:5183/` and scroll to the bottom of the landing page | The footer reads exactly `Task Notes v0.1.0 (0123456)`: 7 commit characters, in parentheses, after the version | [ ] | [ ] |
| 1.4 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0 (abc1234)` | [ ] | [ ] |

## Criterion 2: While pending or failed, no `undefined` or error; the version stands alone when there is no commit

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Run `docker compose up -d backend` with `BUILD_COMMIT` unset (restores the `unknown` default), then reload `http://localhost:5183/` | The footer reads exactly `Task Notes v0.1.0`, with no parentheses, no `unknown` and no `undefined` | [ ] | [ ] |
| 2.2 | Run `docker compose stop backend`, then reload `http://localhost:5183/` | The footer reads exactly `Task Notes`; no `undefined`, `null`, `NaN` or error text appears in the footer | [ ] | [ ] |
| 2.3 | In DevTools Network tab set throttling to "Slow 3G", run `docker compose start backend`, and reload | While `/api/version` is in flight the footer reads `Task Notes`; it changes to `Task Notes v0.1.0` once the response arrives | [ ] | [ ] |
| 2.4 | Set throttling back to "No throttling" | Throttling is off | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 3.2 | Read the run's test titles (add `-- --reporter=verbose` if needed) | `renders the first 7 characters of the commit next to the version`, `renders exactly Task Notes while the version is still loading` and `renders exactly Task Notes when the version is absent` all ran and passed | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer shows 7-character commit next to the version | 4 | | |
| 2. Pending or failed shows no `undefined` or error; version alone without a commit | 4 | | |
| 3. Component test covers success, pending, failure | 2 | | |

Overall result: [ ] PASS  [ ] FAIL
