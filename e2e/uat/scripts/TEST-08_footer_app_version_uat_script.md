# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root if no `.env` exists (defaults are usable as-is).
- Nothing else bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for criterion 4: `npm --prefix frontend install`.
- The expected version is whatever `http://localhost:8010/api/version` reports (the `version` in `backend/pyproject.toml`; `0.1.0` at the time of writing). A later bump changes the expected text without changing this script.

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up --build
   ```
2. Wait until the `db`, `backend` and `frontend` services report as started.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser tab and note the value | The page shows `{"version":"0.1.0"}` (the backend's version) | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading, the note form and the note list | [ ] Pass [ ] Fail |
| 1.3 | Scroll to the footer at the bottom of the page | It reads `Task Notes v0.1.0`, the same version as step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend's GET /api/version, never typed into the component

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` | Its `version` field reads `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open `http://localhost:5183/` and read the footer | It reads `Task Notes v0.1.0`, not `v0.0.0`, so the value is not the frontend's own package version | [ ] Pass [ ] Fail |
| 2.3 | Open browser dev tools, Network tab, filter on `version`, and reload `http://localhost:5183/` | One `GET http://localhost:8010/api/version` request with status 200 and response `{"version":"0.1.0"}` | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no `package.json` import; the value comes from `fetchBackendVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | In a terminal at the repository root, run `docker compose stop backend` | The backend container stops; `http://localhost:8010/api/version` no longer answers | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183/` and read the footer | It reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no trailing space or empty gap | [ ] Pass [ ] Fail |
| 3.3 | In dev tools, Elements tab, inspect `<footer data-testid="app-footer">` | It contains only the text `Task Notes`, with no `app-footer-version` element | [ ] Pass [ ] Fail |
| 3.4 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers again, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains `renders the version returned by the version client` (present path) and `renders exactly Task Notes when the version is absent` (absent path) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
