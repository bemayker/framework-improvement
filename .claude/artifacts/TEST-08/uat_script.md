# UAT Script: TEST-08 Footer shows the backend version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root (defaults are usable as-is for local UAT).
- No other process bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for the test steps (`npm --prefix frontend install`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up --build
   ```
2. Wait until the `db`, `backend` and `frontend` services report as started (the `frontend` log shows the Vite dev server listening on port 5183).

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser | The page shows `{"version":"..."}`; note the value (the backend's version, `0.1.0` at the time of writing) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183` | The landing page shows the title `Task Notes` and the note form | [ ] Pass [ ] Fail |
| 3 | Scroll to the bottom of the page and read the footer | The footer reads `Task Notes v` followed by the same version noted in step 1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source, never a string typed into the component

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Open `frontend/package.json` and read its `version` field | It reads `0.0.0` at the time of writing, and differs from the backend's version noted in step 1 | [ ] Pass [ ] Fail |
| 5 | Open `http://localhost:5183` and read the footer | The footer shows the backend's version, not the `package.json` one | [ ] Pass [ ] Fail |
| 6 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no import of `package.json`; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |
| 7 | In the browser's dev tools Network tab, reload `http://localhost:5183` | One `GET http://localhost:8010/api/version` request answers 200 | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | In a terminal at the repository root, run `docker compose stop backend` | The command reports the backend container stopped | [ ] Pass [ ] Fail |
| 9 | Reload `http://localhost:5183` | The page still renders its title and note form | [ ] Pass [ ] Fail |
| 10 | Read the footer | It reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap | [ ] Pass [ ] Fail |
| 11 | In dev tools, inspect the footer element | It is `<footer data-testid="app-footer">` with no child carrying `data-testid="app-footer-version"` | [ ] Pass [ ] Fail |
| 12 | Run `docker compose start backend`, wait for it to start, then reload the page | The footer reads `Task Notes v` followed by the backend's version again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 13 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 14 | Read the run's test list | It includes `renders the version fetched from the backend` (version present) and `renders only the app name when the version cannot be resolved` (version absent) | [ ] Pass [ ] Fail |

### End-to-end spec

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 15 | From the repository root, run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: its summary line reports no failed test and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 15 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
