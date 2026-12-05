# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out on branch `feature/TEST-08-footer-app-version` (or `main` once merged).
- From the repository root, `docker compose up --build` has started `db`, `backend` (port 8010) and `frontend` (port 5183).
- `frontend/package.json` has `"version": "0.0.0"` and `backend/pyproject.toml` has `version = "0.1.0"`. If either was bumped, read the current values and use them below.
- Frontend dependencies installed (`npm --prefix frontend ci`) for the test step.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser tab | The body reads `{"version":"0.1.0"}` (note the value shown) | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` in another tab | The landing page with the title "Task Notes" loads | [ ] Pass [ ] Fail |
| 1.3 | Scroll to the bottom of the page and read the footer | It reads `Task Notes v0.1.0`, the same value as step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source, the backend

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `http://localhost:5183/` and read the footer | It reads `Task Notes v0.1.0`, never `v0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open the browser dev tools Network tab and reload the page | One `GET` request to `http://localhost:8010/api/version` answers 200 with `{"version":"0.1.0"}` | [ ] Pass [ ] Fail |
| 2.3 | Open `frontend/src/components/AppFooter.tsx` | No version literal and no `package.json` import appear in it | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | From the repository root, run `docker compose stop backend` | The backend container stops | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183/` | The page still loads, and the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null` and no trailing space or gap | [ ] Pass [ ] Fail |
| 3.3 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | From the repository root, run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `shows the backend version once GET /api/version resolves` and `reads exactly Task Notes when the version cannot be resolved` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
