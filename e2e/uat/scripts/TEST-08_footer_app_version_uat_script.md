# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, on `main`).
- Frontend dependencies installed (`npm --prefix frontend install`).
- No other process bound to ports `5183` (frontend) or `8010` (backend).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up --build
   ```
2. Wait until the `db`, `backend` (port 8010) and `frontend` (port 5183) services report as started.

## Steps

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `curl -s http://localhost:8010/api/version` and note the value | It prints `{"version":"0.1.0"}` (the `version` in `backend/pyproject.toml`) | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` in a browser | The landing page shows the "Task Notes" heading, the note form and, at the bottom, the footer | [ ] Pass [ ] Fail |
| 3 | Read the footer | It reads exactly `Task Notes v0.1.0`, the value from step 1 (criterion 1) | [ ] Pass [ ] Fail |
| 4 | Open dev tools, Network tab, filter on `version`, reload the page | One `GET http://localhost:8010/api/version` request answers 200 with `{"version":"0.1.0"}` | [ ] Pass [ ] Fail |
| 5 | Open `frontend/package.json` and read its `version` | It reads `0.0.0`, which differs from the backend's `0.1.0` | [ ] Pass [ ] Fail |
| 6 | Compare the footer with the two versions | The footer reads `Task Notes v0.1.0`, the backend's value, not `0.0.0` (criterion 2) | [ ] Pass [ ] Fail |
| 7 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no `package.json` import; the version arrives through `getAppVersion` from `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |
| 8 | Run `docker compose stop backend`, then run `curl -s http://localhost:8010/api/version` | The backend container stops and curl fails to connect | [ ] Pass [ ] Fail |
| 9 | Reload `http://localhost:5183/` | The page renders; the footer reads exactly `Task Notes`, with no `v`, `undefined`, `null`, `unknown` or trailing space or gap (criterion 3) | [ ] Pass [ ] Fail |
| 10 | In dev tools Elements, inspect `<footer data-testid="app-footer">` | It holds only the text `Task Notes`; there is no `data-testid="app-footer-version"` element | [ ] Pass [ ] Fail |
| 11 | Run `docker compose start backend`, wait until `curl -s http://localhost:8010/api/version` answers, then reload the page | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |
| 12 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes with no failed test and exit code 0; the output lists `shows the version the backend reports once it resolves` and `renders without the version when it cannot be resolved` (criterion 4) | [ ] Pass [ ] Fail |
| 13 | With the stack running, from the repository root run `npx playwright test e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: no failed test on its summary line, exit code 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
