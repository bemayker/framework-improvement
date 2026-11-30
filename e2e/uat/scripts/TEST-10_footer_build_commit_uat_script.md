# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-10-footer-build-commit` (or later, on `main`).
- Frontend dependencies installed (`npm --prefix frontend install`).
- No other process bound to ports `5183` (frontend) or `8010` (backend).

## Test Environment Setup

1. From the repository root, start the stack with a known commit:
   ```bash
   BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up --build -d
   ```
2. Wait until `http://localhost:8010/api/version` answers.

## Steps

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in the browser | The JSON reads `{"version":"0.1.0","commit":"0123456789ab"}` | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` | The landing page shows the heading "Task Notes" | [ ] Pass [ ] Fail |
| 3 | Scroll to the footer at the bottom of the page | It reads exactly `Task Notes v0.1.0 (0123456)`: seven characters of the commit, in parentheses, after the version (criterion 1) | [ ] Pass [ ] Fail |
| 4 | Restart the backend without a commit: `docker compose up -d --force-recreate backend` with `BUILD_COMMIT` unset in the shell, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0`, with no parentheses and no `unknown` (criterion 1, edge case) | [ ] Pass [ ] Fail |
| 5 | Open `http://localhost:5183/` with DevTools on the Network tab, throttling set to "Slow 3G" | While `/api/version` is pending, the footer reads `Task Notes` only, with no `undefined`, `null` or error text (criterion 2) | [ ] Pass [ ] Fail |
| 6 | Run `docker compose stop backend`, then reload `http://localhost:5183/` | `/api/version` fails in the Network tab, and the footer reads exactly `Task Notes`, with no version, no commit, no `undefined` and no error message (criterion 2) | [ ] Pass [ ] Fail |
| 7 | Run `docker compose start backend`, wait until `/api/version` answers, then reload | The footer shows the version again | [ ] Pass [ ] Fail |
| 8 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run lists `shows the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders without the version when it cannot be resolved`; no failed or errored test; exit code 0 (criterion 3) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 8 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
