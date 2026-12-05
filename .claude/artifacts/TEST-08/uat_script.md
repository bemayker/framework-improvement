# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out on branch `feature/TEST-08-footer-app-version` (or `main` once merged).
- Stack running from the repository root: `docker compose up -d` (backend on port 8010, frontend on port 5183).
- Frontend dependencies installed for steps 11 and 13: `npm --prefix frontend install`.
- Have `backend/pyproject.toml` open: the expected version is its `version =` line, not a number in this document. At the time of writing it is `0.1.0`, and `frontend/package.json` reads `0.0.0`.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser tab | The JSON shows `"version"` equal to the `version =` line in `backend/pyproject.toml` (`0.1.0` at the time of writing) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` | The landing page shows the `Task Notes` heading | [ ] Pass [ ] Fail |
| 3 | Scroll to the bottom of the page and read the footer | It reads `Task Notes v` followed by the version from step 1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend's GET /api/version at runtime

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Open `frontend/package.json` | Its `version` field differs from the backend version (`0.0.0` at the time of writing) | [ ] Pass [ ] Fail |
| 5 | Open `http://localhost:5183/` and read the footer | It shows the backend's version from step 1, not the `frontend/package.json` version | [ ] Pass [ ] Fail |
| 6 | Open the browser developer tools Network tab and reload the page | A GET request to `http://localhost:8010/api/version` appears with status 200, and its response `version` equals the number in the footer | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | From the repository root run `docker compose stop backend` | The command reports the backend container stopped | [ ] Pass [ ] Fail |
| 8 | Reload `http://localhost:5183/` | The page loads; the footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no blank footer | [ ] Pass [ ] Fail |
| 9 | In the Network tab, find the request to `/api/version` | It shows as failed | [ ] Pass [ ] Fail |
| 10 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers, then reload `http://localhost:5183/` | The footer reads `Task Notes v` followed by the backend version again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 11 | From the repository root run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 12 | Read `frontend/src/components/AppFooter.test.tsx` | It contains a test asserting the footer shows a mocked backend version and a test asserting the footer shows only `Task Notes` when the version request fails | [ ] Pass [ ] Fail |

### Regression: TEST-04 and the E2E spec

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 13 | From the repository root run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
