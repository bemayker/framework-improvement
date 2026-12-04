# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-10-footer-build-commit` (or later, once merged, on `main`), with the repository root as the working directory.
- Copy `.env.example` to `.env` in the repository root (defaults are usable as-is for local UAT).
- No other process bound to ports `5183` (frontend), `8010` (backend) or `5442` (database).
- Frontend dependencies installed for the test steps (`npm --prefix frontend install`).
- Chrome, for the DevTools steps in Criterion 2.

Note on how the footer gets its data: the browser calls the backend origin directly (`http://localhost:8010`, from `VITE_API_BASE_URL` in `docker-compose.yml`), there is no Vite proxy. The backend reads the commit from `BUILD_COMMIT`; unset, it reports `unknown`, so a manual check of the commit needs `BUILD_COMMIT` set on the backend.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | In a terminal, run `BUILD_COMMIT=1b2117a9c3d4e5f60718293a4b5c6d7e8f901234 docker compose up --build -d` | The `db`, `backend` and `frontend` containers report as started | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:8010/api/version` in a browser | The JSON shows `"commit": "1b2117a9c3d4"` and a `"version"` value, for example `"0.1.0"`; note the version | [ ] Pass [ ] Fail |
| 3 | Open `http://localhost:5183/` | The landing page loads with the "Task Notes" heading | [ ] Pass [ ] Fail |
| 4 | Scroll to the footer at the bottom of the page | It reads `Task Notes v{the version from step 2} (1b2117a)`, exactly 7 commit characters inside the parentheses | [ ] Pass [ ] Fail |
| 5 | In DevTools, inspect the footer element | The commit sits in `<span data-testid="app-footer-commit">` and holds `(1b2117a)` | [ ] Pass [ ] Fail |
| 6 | Run `docker compose down`, then `docker compose up --build -d` with no `BUILD_COMMIT` set, and reload `http://localhost:5183/` | The footer reads `Task Notes v{version}` with no parentheses and no `unknown` | [ ] Pass [ ] Fail |

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Start the stack from Criterion 1 step 1 again (with `BUILD_COMMIT` set) before these steps.

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Open `http://localhost:5183/` in Chrome, open DevTools, Network, set throttling to "Slow 3G", and reload | Before `/api/version` completes, the footer reads `Task Notes` only, with no `undefined`, `null` or error text | [ ] Pass [ ] Fail |
| 8 | In DevTools, Network, right-click the `/api/version` request and choose "Block request URL", then reload | The footer reads exactly `Task Notes`, with no `undefined`, `null`, `(` or error text | [ ] Pass [ ] Fail |
| 9 | Remove the block in DevTools, Network request blocking, and reload | The footer reads `Task Notes v{version} (1b2117a)` again | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | Open `frontend/src/components/AppFooter.test.tsx` | It holds a success test (`shows the first 7 characters of the commit next to the version`), a pending test (`renders only the app name while the version is loading`) and a failure test (`renders only the app name when the version cannot be resolved`) | [ ] Pass [ ] Fail |

### End-to-end spec

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 12 | With the stack running, run `npx playwright test e2e/tests/TEST-10_footer_build_commit.spec.ts e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: its summary line reports no failed test and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |

## Corrections to the plan's Manual verification plan

- Added the origin note (browser calls the backend directly on port 8010, `BUILD_COMMIT` needed on the backend) as prerequisites.
- Added step 5 (inspect `app-footer-commit`) and step 12 (the Playwright specs), which the plan did not list.
