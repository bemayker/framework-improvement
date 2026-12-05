# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally on branch `feature/TEST-08-footer-app-version` (or `main` once merged).
- The stack is running: `docker compose up -d` from the repo root, backend on `http://localhost:8010`, frontend on `http://localhost:5183`.
- The expected version is whatever `http://localhost:8010/api/version` reports (`0.1.0` at the time of writing); a later version bump changes the expected text, not this script.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser tab | The page shows `{"version":"0.1.0"}` (note the value) | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` | The landing page shows the heading `Task Notes` | [ ] Pass [ ] Fail |
| 1.3 | Scroll to the bottom of the page | The footer reads `Task Notes v0.1.0`, matching the value from step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend at runtime, not from package.json

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` and read its `"version"` field | It reads `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open `http://localhost:5183/` and read the footer | It reads `Task Notes v0.1.0`, not `v0.0.0` | [ ] Pass [ ] Fail |
| 2.3 | Open the browser devtools Network tab and reload `http://localhost:5183/` | A `GET` request to `http://localhost:8010/api/version` appears with status `200` | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It contains no version string literal and no `package.json` import | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `docker compose stop backend` from the repo root | The command reports the backend container stopped | [ ] Pass [ ] Fail |
| 3.2 | Open `http://localhost:5183/` and hard-reload | The footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no trailing space | [ ] Pass [ ] Fail |
| 3.3 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers, and reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` from the repo root | The run passes: its summary line reports no failed or errored test and the command exits 0; the output lists `renders the version returned by the backend client, not the frontend package version` and `renders the app name without a version when the backend version cannot be fetched` | [ ] Pass [ ] Fail |

### Criterion 5: Loading state shows the app name only

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5.1 | Open `http://localhost:5183/` with devtools open, Network tab, throttling set to `Slow 3G`, and reload | While the `api/version` request is pending, the footer reads `Task Notes` with no version | [ ] Pass [ ] Fail |
| 5.2 | Wait for the `api/version` request to complete | The footer changes to `Task Notes v0.1.0` without the page reloading | [ ] Pass [ ] Fail |
| 5.3 | Reset throttling to `No throttling` | Throttling is off | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 14 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
