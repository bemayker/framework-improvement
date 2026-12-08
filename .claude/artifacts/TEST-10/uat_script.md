# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Stack started from the repository root with `BUILD_COMMIT=577e259711e6d38c3127df61952071b0fe0b1cce docker compose up -d --build`; frontend at `http://localhost:5183`, backend at `http://localhost:8010`.
- Browser with DevTools (Network tab).
- Frontend dependencies installed (`npm --prefix frontend ci`), needed for step 3.1. Root dependencies installed (`npm ci` at the repository root, plus `npx playwright install` if the Playwright browsers are not installed yet), needed for step 2.4.
- Reference values: read `"version"` from `http://localhost:8010/api/version` (`0.1.0` at the time of writing); a later bump changes the expected text, not this script.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:8010/api/version` in the browser | The JSON shows `"commit": "577e259711e6"` and a `"version"` value (`0.1.0` today) | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` and read the footer at the bottom of the landing page | It reads `Task Notes v0.1.0 (577e259)`: the version from step 1.1, then the first 7 characters of the commit in parentheses | [ ] Pass [ ] Fail |
| 1.3 | Right-click the commit text and choose Inspect | It sits in a span with `data-testid="app-footer-commit"` directly after the `app-footer-version` span | [ ] Pass [ ] Fail |
| 1.4 | Restart the stack with `docker compose up -d` without BUILD_COMMIT set, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0 (unknown)`, TEST-09's default commit cut to 7 characters | [ ] Pass [ ] Fail |

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Restore the commit with `BUILD_COMMIT=577e259711e6d38c3127df61952071b0fe0b1cce docker compose up -d`. In DevTools Network, right-click any request, choose Block request URL, enter `*/api/version`, then reload `http://localhost:5183/` | The footer reads exactly `Task Notes`, with no `undefined`, `null`, `NaN` or error text and no parentheses | [ ] Pass [ ] Fail |
| 2.2 | Remove the block, set Network throttling to Slow 3G and reload | While the `/api/version` request is pending the footer reads `Task Notes` only; once it completes it reads `Task Notes v0.1.0 (577e259)` | [ ] Pass [ ] Fail |
| 2.3 | Reset throttling, stop the backend with `docker compose stop backend` and reload `http://localhost:5183/` | The landing page still loads and the footer reads `Task Notes`, with no error shown on the page. Start the backend again with `docker compose start backend` afterwards | [ ] Pass [ ] Fail |
| 2.4 | Added at build time for the commit-less edge case the plan covers only at unit and E2E level: run `npm exec --no -- playwright test --config playwright.config.ts e2e/tests/TEST-10_footer_build_commit.spec.ts` from the repository root with the stack running | The run passes: its summary line reports no failed or errored test and the command exits 0. Its second test fulfils `/api/version` with `{"version": "0.1.0"}` and asserts the footer reads `Task Notes v0.1.0` with no commit span | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` from the repository root | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 3.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `renders the first 7 characters of the build commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
