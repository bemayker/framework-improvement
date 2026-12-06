# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root (defaults are usable as-is).
- No other process bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for steps 11, 12 and 16 (`npm --prefix frontend install`).
- Start the stack from the repository root: `docker compose up --build`, and wait until `db`, `backend` and `frontend` report as started.
- The expected version is whatever `backend/pyproject.toml` `[project].version` holds (`0.1.0` at the time of writing); read it from step 1 rather than from this document.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser tab and note the `version` value | The body reads `{"version":"0.1.0"}` (or the current backend version) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading | [ ] Pass [ ] Fail |
| 3 | Scroll to the bottom of the page and read the footer | The footer reads `Task Notes v` followed by the version noted in step 1, matching exactly | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend at runtime, never package.json

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Open `frontend/package.json` | Its `version` field reads `0.0.0` | [ ] Pass [ ] Fail |
| 5 | Open `http://localhost:5183/` and read the footer | It shows the backend version from step 1, and `0.0.0` appears nowhere in it | [ ] Pass [ ] Fail |
| 6 | In browser dev tools, open the Network tab and reload `http://localhost:5183/` | One GET request to `http://localhost:8010/api/version` answers 200, and its response `version` is the value shown in the footer | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Stop only the backend: `docker compose stop backend` | `http://localhost:8010/api/version` no longer answers | [ ] Pass [ ] Fail |
| 8 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap | [ ] Pass [ ] Fail |
| 9 | In dev tools, inspect the footer element | It holds the text `Task Notes` and no element with `data-testid="app-version"` | [ ] Pass [ ] Fail |
| 10 | Start the backend again: `docker compose start backend`, then reload `http://localhost:5183/` | The footer reads `Task Notes v` followed by the backend version again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 12 | In the output, find the tests `renders the backend version once GET /api/version resolves` and `reads exactly Task Notes when the version request fails` | Both are listed as passed | [ ] Pass [ ] Fail |

### Criterion 5: Before GET /api/version resolves, the footer reads exactly Task Notes

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 13 | Open `http://localhost:5183/`, set dev tools Network throttling to "Slow 3G" (or a profile with several seconds of latency) and reload | While the GET `/api/version` request is pending, the footer reads exactly `Task Notes` | [ ] Pass [ ] Fail |
| 14 | Wait for the request to finish | The footer changes to `Task Notes v` followed by the backend version, without the page moving or reloading | [ ] Pass [ ] Fail |
| 15 | Set throttling back to "No throttling" | Throttling is off | [ ] Pass [ ] Fail |

### Automated E2E (additional check)

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 16 | From the repository root, run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 16 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
