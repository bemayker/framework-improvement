# UAT Script: TEST-08 Footer shows the app version

The footer shows the version the backend reports at runtime (`GET /api/version`), not one read from `frontend/package.json`.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally on branch `feature/TEST-08-footer-app-version` (or later, `main`).
- From the repository root, `docker compose up --build` has started `db`, `backend` and `frontend`; nothing else is bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for Criterion 4 (`npm --prefix frontend install`).
- A browser with dev tools.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser tab | The page shows `{"version":"0.1.0"}` (or whatever `backend/pyproject.toml` `[project].version` now says; note it) | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading, the note form, and a footer at the bottom | [ ] Pass [ ] Fail |
| 1.3 | Read the footer text | It reads `Task Notes v` followed by the version noted in step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source (the backend), never a string typed into the component

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` | Its `version` differs from the backend's version noted in step 1.1 (today `0.0.0` against `0.1.0`) | [ ] Pass [ ] Fail |
| 2.2 | Open `http://localhost:5183/` | The footer shows the backend's version, not the `frontend/package.json` one | [ ] Pass [ ] Fail |
| 2.3 | Open browser dev tools, Network tab, reload `http://localhost:5183/` | One GET request to `http://localhost:8010/api/version` answering 200 with the body noted in step 1.1 | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no `package.json` import; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `docker compose stop backend` | The backend container stops | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap | [ ] Pass [ ] Fail |
| 3.3 | In dev tools Elements, inspect the footer (`data-testid="app-footer"`) | It holds only the text `Task Notes` and no element with `data-testid="app-version"` | [ ] Pass [ ] Fail |
| 3.4 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, reload `http://localhost:5183/` | The footer reads `Task Notes v` followed by the backend's version again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: no failed or errored test is reported and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Read the reported test titles | They include `renders the version the version client resolves next to the app name` and `renders exactly the app name when the version cannot be resolved` | [ ] Pass [ ] Fail |
| 4.3 | With the stack from the prerequisites running, run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` from the repository root | The run passes: no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 14 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
