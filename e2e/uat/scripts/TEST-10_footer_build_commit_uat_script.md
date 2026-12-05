# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out on branch `feature/TEST-10-footer-build-commit` (or `main` once merged).
- Commands run from the repository root. The stack starts down: run `docker compose down` first.
- The backend serves the commit `unknown` unless the `BUILD_COMMIT` environment variable is set when the stack starts. `docker-compose.yml` passes it through to the backend (`BUILD_COMMIT: ${BUILD_COMMIT:-}`), so every step that expects a commit sets it on the `docker compose up` command itself, as in step 1.
- The backend version is the `version =` line in `backend/pyproject.toml`, `0.1.0` at the time of writing.
- For steps 7 and 9: install the frontend dependencies with `npm --prefix frontend ci`.
- For step 10: run `npm ci` at the repository root, then `npx playwright install chromium`.

## Steps

### Criterion 1: The footer shows the first 7 characters of the commit next to the version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build` | The backend, frontend and database containers report running | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:8010/api/version` in a browser tab | The JSON reads `{"version":"0.1.0","commit":"0123456789ab"}` (the backend keeps 12 characters) | [ ] Pass [ ] Fail |
| 3 | Open `http://localhost:5183/` and read the footer at the bottom of the landing page | It reads `Task Notes v0.1.0 (0123456)`: seven characters of the commit, in parentheses, directly after the version | [ ] Pass [ ] Fail |

### Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Run `docker compose stop backend`, then reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no version, no parentheses, no `undefined`, no `null`, no error text. The version and the commit come from the same request, so with it failed there is no version to show (plan decision D1) | [ ] Pass [ ] Fail |
| 5 | Run `docker compose start backend`, wait until `http://localhost:8010/api/version` answers, then reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0 (0123456)` again | [ ] Pass [ ] Fail |
| 6 | Run `docker compose down`, then `docker compose up -d` with no `BUILD_COMMIT` set, wait until `http://localhost:8010/api/version` answers, and open `http://localhost:5183/` | The API reports `"commit":"unknown"` and the footer reads exactly `Task Notes v0.1.0`, with no `(unknown)` and no parentheses (plan decision D2) | [ ] Pass [ ] Fail |
| 7 | The pending state lasts milliseconds in a browser and cannot be held by hand, so read the component test instead: run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test, and the command exits 0. The file includes `renders no commit while the version request is pending` | [ ] Pass [ ] Fail |

### Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 8 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `renders the first 7 characters of the commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails` | [ ] Pass [ ] Fail |
| 9 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

### Regression: E2E spec and the earlier footer specs

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | With the stack up, run `npx playwright test e2e/tests/TEST-10_footer_build_commit.spec.ts e2e/tests/TEST-08_footer_app_version.spec.ts e2e/tests/TEST-04_page_footer.spec.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 10 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
