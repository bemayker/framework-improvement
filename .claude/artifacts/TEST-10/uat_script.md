# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Node installed; repository root checked out on branch `feature/TEST-10-footer-build-commit`; ports 5183 and 8010 free.
- Frontend dependencies installed with `npm --prefix frontend install`.
- Backend answers on http://localhost:8010, frontend on http://localhost:5183.
- Footer elements carry `data-testid="app-footer"`, `data-testid="app-version"` and `data-testid="app-commit"`.

## Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | From the repository root run `BUILD_COMMIT=0123456789abcdef docker compose up -d --build` | The containers start | [ ] | [ ] |
| 1.2 | Open http://localhost:8010/api/version in a browser | The JSON reads `{"version":"0.1.0","commit":"0123456789ab"}` | [ ] | [ ] |
| 1.3 | Open http://localhost:5183/ and scroll to the footer | It reads `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters in parentheses, right after the version | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Prerequisite: the stack from Criterion 1 is running.

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open http://localhost:5183/, open DevTools, Network, right-click the `version` request, choose "Block request URL", then reload | The footer reads `Task Notes` only: no version, no commit, no `undefined`, no error text | [ ] | [ ] |
| 2.2 | Unblock the URL, set Network throttling to a custom profile with 10000 ms latency, reload and look at the footer before the request finishes | The footer reads `Task Notes` only, with no `undefined`; once the request completes it reads `Task Notes v0.1.0 (0123456)` | [ ] | [ ] |
| 2.3 | Remove throttling. Run `docker compose up -d --build` without `BUILD_COMMIT` set (the backend then reports `"commit":"unknown"`), then reload http://localhost:5183/ | The footer reads `Task Notes v0.1.0`: the version alone, with no parentheses and no `unknown` or `unknow` | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| Step | Action | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: no failed or errored test on the summary line, exit code 0 | [ ] | [ ] |
| 3.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version request is pending` and `renders only the app name when the version request fails` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer shows the first 7 commit characters | 1.1 to 1.3 | | |
| 2. Pending or failed request shows no commit, no `undefined` | 2.1 to 2.3 | | |
| 3. Component test covers success, pending, failure | 3.1 to 3.2 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
