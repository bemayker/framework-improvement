# UAT Script: TEST-10 Footer shows the build commit

The footer shows the short build commit (the first 7 characters of the `commit` field from `GET /api/version`) in parentheses after the version. While the request is pending or when it fails, the footer reads exactly `Task Notes`; when the backend reports no usable commit, it reads the version alone.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally on branch `feature/TEST-10-footer-build-commit` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root if it does not exist (defaults are usable as-is for local UAT).
- No other process bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for criterion 3 (`npm --prefix frontend ci`).

## Test Environment Setup

1. From the repository root, start the stack with a known commit:
   ```bash
   BUILD_COMMIT=abcdef123456 docker compose up --build -d
   ```
2. Wait until the `db`, `backend` (port 8010) and `frontend` (port 5183) services report as started.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser | The JSON shows `"commit": "abcdef123456"` and a `"version"` value, e.g. `0.1.0` | [ ] Pass [ ] Fail |
| 1.2 | Navigate to `http://localhost:5183/` | The landing page loads with the `Task Notes` heading | [ ] Pass [ ] Fail |
| 1.3 | Read the footer at the bottom of the page | It reads `Task Notes v0.1.0 (abcdef1)`: the version from step 1.1, then the first 7 characters of the commit in parentheses | [ ] Pass [ ] Fail |

### Criterion 2: While pending or on failure the footer shows the version alone, never broken text

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | On `http://localhost:5183/`, open DevTools, Network, set throttling to `Slow 3G`, and reload | While `/api/version` is pending the footer reads `Task Notes` only, with no `undefined`, `null` or error text | [ ] Pass [ ] Fail |
| 2.2 | Run `docker compose stop backend`, then reload `http://localhost:5183/` | The footer reads `Task Notes` only, with no `undefined`, `null`, `unknown` or error text | [ ] Pass [ ] Fail |
| 2.3 | Run `BUILD_COMMIT= docker compose up --build -d backend` (the backend restarts with no commit, so it reports `unknown`), then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0`, the version alone, with no parentheses and no `unknown` | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 3.2 | Read the test titles in the output | They include `renders the first 7 characters of the commit next to the version`, `renders only the app name while the version is loading` and `renders only the app name when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 8 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
