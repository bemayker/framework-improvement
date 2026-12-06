# UAT Script: TEST-10 Footer shows the build commit

The footer shows the first 7 characters of the commit that `GET /api/version` reports, in parentheses after the version.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally on branch `feature/TEST-10-footer-build-commit` (or later, `main`).
- Criteria 1 and 2: from the repository root, `BUILD_COMMIT=0123456789abcdef docker compose up -d --build` has started `db`, `backend` and `frontend`; nothing else is bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for Criterion 3 (`npm --prefix frontend ci`).
- A browser with dev tools.
- Do NOT run the TEST-08 E2E spec (`e2e/tests/TEST-08_footer_app_version.spec.ts`) against the stack built with `BUILD_COMMIT` set: its exact-text assertion expects a footer with no commit and fails there by design. It passes on the default stack (step 2.3 restores it).

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser tab | The JSON shows `"commit": "0123456789ab"` and a `version` value, e.g. `"0.1.0"`; note the version | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading | [ ] Pass [ ] Fail |
| 1.3 | Scroll to the footer at the bottom of the page and read it | It reads `Task Notes v0.1.0 (0123456)`: the version noted in step 1.1, then the first 7 characters of the commit in parentheses | [ ] Pass [ ] Fail |
| 1.4 | In dev tools Elements, inspect the footer (`data-testid="app-footer"`) | It holds an `app-version` element with the version and an `app-commit` element with exactly `0123456` | [ ] Pass [ ] Fail |

### Criterion 2: Pending or failure shows the app name alone, never `undefined` or an error

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `http://localhost:5183/` with dev tools open, Network tab, throttling set to "Slow 3G" | While `/api/version` is still pending the footer reads exactly `Task Notes`, with no "undefined", "null" or error text | [ ] Pass [ ] Fail |
| 2.2 | Run `docker compose stop backend`, then reload `http://localhost:5183/` | The footer reads exactly `Task Notes`, with no "undefined", "null" or error text, and the page stays usable | [ ] Pass [ ] Fail |
| 2.3 | Run `docker compose up -d --build backend` with `BUILD_COMMIT` unset (the shell variable from the prerequisites is not exported, so a fresh shell or `unset BUILD_COMMIT`), then open `http://localhost:8010/api/version` | The JSON shows `"commit": "unknown"` | [ ] Pass [ ] Fail |
| 2.4 | Reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0` with no parentheses and no "unknown" | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 3.2 | Read the reported test titles | They include `renders the first 7 characters of the build commit next to the version`, `renders exactly the app name while the version is loading` and `renders exactly the app name when the version cannot be resolved` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
