# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, on `main`).
- From the repository root, `docker compose up -d --build` has finished and all three services (db, backend, frontend) are running.
- Frontend reachable at `http://localhost:5183`, backend at `http://localhost:8010`.
- For Criterion 4: frontend dependencies installed (`npm --prefix frontend install`).
- The expected version is whatever `GET /api/version` returns (`version` in `backend/pyproject.toml`). At the time of writing it is `0.1.0`; if it has been bumped, substitute the new value wherever `0.1.0` appears below.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | In a terminal run `curl -s http://localhost:8010/api/version` | It prints `{"version":"0.1.0"}`; note the value | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` in a browser | The landing page shows the `Task Notes` heading | [ ] Pass [ ] Fail |
| 1.3 | Scroll to the footer at the bottom of the page | It reads `Task Notes v0.1.0`, the same value as step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend at runtime, not frontend/package.json

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` and read its `version` field | It is `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open `http://localhost:5183/` | The footer reads `Task Notes v0.1.0`, not `Task Notes v0.0.0` | [ ] Pass [ ] Fail |
| 2.3 | Open browser DevTools, Network tab, reload the page | A request to `http://localhost:8010/api/version` appears with status 200 and response `{"version":"0.1.0"}`, and the footer value matches it | [ ] Pass [ ] Fail |

### Criterion 3: An unresolvable version shows the app name without a version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `docker compose stop backend` from the repository root | The backend container stops | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or empty gap | [ ] Pass [ ] Fail |
| 3.3 | In DevTools, Elements tab, inspect the `footer` element | It contains no element with `data-testid="app-footer-version"` | [ ] Pass [ ] Fail |
| 3.4 | Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` answers, then reload the page | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |
| 3.5 | Loading state: in DevTools, Network tab, set throttling to `Slow 3G` and reload | Until the `/api/version` request completes the footer reads `Task Notes` with no version, then changes to `Task Notes v0.1.0` | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed test and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains a test titled `renders the backend version once it resolves` (version present) and one titled `renders the app name without a version when the version request fails` (version absent) | [ ] Pass [ ] Fail |

### Related: automated checks

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5.1 | From the repository root run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` with the stack running | The run passes: its summary line reports no failed test and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 15 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
