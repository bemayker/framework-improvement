# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out on branch `feature/TEST-10-footer-build-commit` (or `main` once merged).
- Frontend dependencies installed (`npm --prefix frontend ci`) for steps 11 and 12.
- Chrome or Edge with DevTools for steps 6 to 10.

## Test Environment Setup

1. From the repository root run `BUILD_COMMIT=0123456789abcdef docker compose up -d --build`.
2. Wait until the frontend (http://localhost:5183) and backend (http://localhost:8010) answer.

## Steps

| # | Criterion | Step | Expected Result | Pass/Fail |
|---|-----------|------|------------------|-----------|
| 1 | 1 | Open `http://localhost:8010/api/version` in a browser tab | The JSON reads `"commit": "0123456789ab"` and a `"version"` value such as `0.1.0` | [ ] Pass [ ] Fail |
| 2 | 1 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading, the note form and the note list | [ ] Pass [ ] Fail |
| 3 | 1 | Read the footer at the bottom of the page | It reads `Task Notes v0.1.0 (0123456)`: the version from step 1 and exactly the 7 characters `0123456` in parentheses | [ ] Pass [ ] Fail |
| 4 | 1 | Rebuild without a commit: `docker compose up -d --build` with `BUILD_COMMIT` unset, then reload `http://localhost:5183/` | `/api/version` returns `"commit": "unknown"` | [ ] Pass [ ] Fail |
| 5 | 1 | Read the footer | It reads `Task Notes v0.1.0` with no parentheses and no `unknown` | [ ] Pass [ ] Fail |
| 6 | 2 | Open `http://localhost:5183/`, open DevTools, Network, set throttling to "Slow 3G", and reload | While the `/api/version` request is pending the footer reads `Task Notes` only, with no `undefined`, `null` or error text | [ ] Pass [ ] Fail |
| 7 | 2 | Right-click the `version` request, choose "Block request URL", set throttling to "No throttling", and reload | The request shows as blocked and the footer reads exactly `Task Notes`, with no error text | [ ] Pass [ ] Fail |
| 8 | 2 | Remove the block, run `docker compose stop backend`, and reload | The footer reads exactly `Task Notes` | [ ] Pass [ ] Fail |
| 9 | 2 | Run `docker compose start backend` and reload | The footer shows the version again, as in step 5 (or step 3 when built with a commit) | [ ] Pass [ ] Fail |
| 10 | 2 | Inspect the footer in the Elements panel while the backend is stopped (repeat step 8 if needed) | No element with `data-testid="app-commit"` exists inside it | [ ] Pass [ ] Fail |
| 11 | 3 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: no failed or errored test, exit code 0 | [ ] Pass [ ] Fail |
| 12 | 3 | Read the test titles in the output | It lists `shows the first 7 characters of the build commit next to the version`, `shows only the app name while the version is loading` and `shows only the app name when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
