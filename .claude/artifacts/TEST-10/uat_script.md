# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- The stack is built with a commit set, from the repository root: `BUILD_COMMIT=0123456789abcdef docker compose up --build -d` (backend on `http://localhost:8010`, frontend on `http://localhost:5183`).
- Frontend dependencies installed (`npm --prefix frontend install`) for the test step.
- A browser with developer tools (Network tab) for Criterion 2, step 7.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in the browser | The JSON reads `"commit": "0123456789ab"` next to a `"version"` value (for example `"0.1.0"`) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` | The landing page shows the `Task Notes` title and the note form | [ ] Pass [ ] Fail |
| 3 | Read the footer at the bottom of the page | It reads `Task Notes v{version} (0123456)`, for example `Task Notes v0.1.0 (0123456)`: exactly 7 commit characters in parentheses after the version | [ ] Pass [ ] Fail |
| 4 | Rebuild without a commit: `docker compose up --build -d` (no `BUILD_COMMIT`), then reload `http://localhost:5183/` | The footer reads `Task Notes v{version}` with no parentheses and no `unknown` | [ ] Pass [ ] Fail |

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Run with the stack up as in Criterion 1, step 4, or with `BUILD_COMMIT` set.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5 | Stop the backend: `docker compose stop backend` | The command succeeds | [ ] Pass [ ] Fail |
| 6 | Reload `http://localhost:5183/` and read the footer | It reads exactly `Task Notes`; nowhere on the page does `undefined`, `null`, `unknown` or an error message appear | [ ] Pass [ ] Fail |
| 7 | In the browser developer tools, Network tab, set throttling to `Slow 3G`, start the backend again with `docker compose start backend`, and reload `http://localhost:5183/` | While `/api/version` is still pending the footer reads `Task Notes`; once it completes it reads `Task Notes v{version}` (plus the commit in parentheses when the build set one) | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | From the repository root run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 9 | Read the test titles in the output | They include `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders only the app name when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 9 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
