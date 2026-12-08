# UAT Script: TEST-10 Footer shows the build commit

Manual verification of the footer's short build commit, next to the version.

## Prerequisites

- The stack runs via Docker Compose from the repo root; frontend at http://localhost:5183, backend at http://localhost:8010.
- **The with-commit footer path needs the backend started with `BUILD_COMMIT` set.** docker-compose passes `BUILD_COMMIT` through to the backend (`BUILD_COMMIT: ${BUILD_COMMIT:-unknown}`), from the shell or from `.env`. Without it the backend reports `"unknown"` and the footer shows the version alone.
- Frontend dependencies installed for Criterion 3 (`npm --prefix frontend install`).
- A browser with DevTools.

## Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | At the repo root run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d backend` | The backend container is recreated | [ ] | [ ] |
| 1.2 | Run `curl -s http://localhost:8010/api/version` | The body is `{"version":"0.1.0","commit":"0123456789ab"}` (note the version value it reports) | [ ] | [ ] |
| 1.3 | Open http://localhost:5183/ in a browser | The landing page with the "Task Notes" heading loads | [ ] | [ ] |
| 1.4 | Read the footer at the bottom of the page | It reads exactly `Task Notes v0.1.0 (0123456)`: the version from step 1.2 followed by the first 7 characters of the commit in parentheses | [ ] | [ ] |
| 1.5 | Run `BUILD_COMMIT=abc1234 docker compose up -d backend`, then reload the page | The footer reads `Task Notes v0.1.0 (abc1234)` | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows no commit, never `undefined` or an error

Prerequisites: the stack from Criterion 1 runs with `BUILD_COMMIT=abc1234`; DevTools open on http://localhost:5183/.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | In DevTools > Network set throttling to "Slow 3G" and reload | While the `api/version` request is pending the footer reads `Task Notes` (no version, no commit, no `undefined`) | [ ] | [ ] |
| 2.2 | Wait for the request to finish, then set throttling back to "No throttling" | The footer reads `Task Notes v0.1.0 (abc1234)` | [ ] | [ ] |
| 2.3 | In DevTools > Network right-click the `api/version` request, choose "Block request URL", and reload | The footer reads `Task Notes · version unavailable`, with no commit and no `undefined` or `null` | [ ] | [ ] |
| 2.4 | Remove the block. Run `BUILD_COMMIT= docker compose up -d backend` and reload | `curl -s http://localhost:8010/api/version` reports `"commit":"unknown"` and the footer reads `Task Notes v0.1.0` with nothing after the version | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 3.2 | Read the test names in the output | They include `shows the first 7 characters of the build commit next to the version`, `shows no commit while the version request is pending` and `shows no commit and no undefined when the version request fails` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Commit shown next to the version | 5 | | |
| 2. Pending, failure and unknown show no commit | 4 | | |
| 3. Component test covers the paths | 2 | | |

Tester: ____________  Date: ____________  Overall: [ ] PASS  [ ] FAIL
