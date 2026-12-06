# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-10-footer-build-commit` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root (defaults are usable as-is).
- No other process bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for steps 11, 12 and 13 (`npm --prefix frontend install`).
- Start the stack from the repository root with a commit set: `BUILD_COMMIT=3f9c2ab71d04e5f6a7b8c9d0e1f2a3b4c5d6e7f8 docker compose up --build -d`, and wait until `db`, `backend` and `frontend` report as started.
- The expected version is whatever `backend/pyproject.toml` `[project].version` holds (`0.1.0` at the time of writing); read it from step 1 rather than from this document.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser tab | The body reads `{"version":"0.1.0","commit":"3f9c2ab71d04"}` (the version is whatever `backend/pyproject.toml` holds) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` and scroll to the footer | The footer reads `Task Notes v0.1.0 (3f9c2ab)`: the version from step 1, then the first 7 characters of its commit in parentheses | [ ] Pass [ ] Fail |
| 3 | In dev tools, inspect the footer | It holds `<span data-testid="app-version">v0.1.0</span>` and `<span data-testid="app-commit">(3f9c2ab)</span>` | [ ] Pass [ ] Fail |

### Criterion 2: Pending or failed shows no undefined or error; no usable commit shows the version alone

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | In dev tools Network tab set throttling to "Slow 3G" and reload `http://localhost:5183/` | While GET `/api/version` is pending the footer reads exactly `Task Notes`; when it answers it reads `Task Notes v0.1.0 (3f9c2ab)` | [ ] Pass [ ] Fail |
| 5 | Set throttling back to "No throttling", stop the backend with `docker compose stop backend`, and reload `http://localhost:5183/` | The footer reads exactly `Task Notes`, with no `undefined`, `null`, `unknown` or error text | [ ] Pass [ ] Fail |
| 6 | Restart the backend without a commit: `docker compose up -d backend` (with BUILD_COMMIT unset in this shell), then open `http://localhost:8010/api/version` | The body reads `{"version":"0.1.0","commit":"unknown"}` | [ ] Pass [ ] Fail |
| 7 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes v0.1.0`, with no parentheses and no `unknown` | [ ] Pass [ ] Fail |
| 8 | In dev tools, inspect the footer | It holds no element with `data-testid="app-commit"` | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 9 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 10 | In the output, find `renders the first 7 characters of the commit after the version`, `reads exactly Task Notes while the version is loading` and `reads exactly Task Notes when the version request fails` | All three are listed as passed | [ ] Pass [ ] Fail |

### Automated E2E (additional check)

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | From the repository root, run `npx playwright test e2e/tests/TEST-10_footer_build_commit.spec.ts e2e/tests/TEST-08_footer_app_version.spec.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 12 | From the repository root, run `npm --prefix frontend test -- src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 13 | In that output, find `returns a null commit when the body has no string commit` | It is listed as passed | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
