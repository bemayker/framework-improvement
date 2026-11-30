# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out on branch `feature/TEST-08-footer-app-version` (or `main` once merged).
- Frontend dependencies installed (`npm --prefix frontend install`) for step 13.

## Test Environment Setup

1. From the repository root run `docker compose up -d --build`.
2. Wait until the frontend (http://localhost:5183) and backend (http://localhost:8010) answer.

## Steps

| # | Criterion | Step | Expected Result | Pass/Fail |
|---|-----------|------|------------------|-----------|
| 1 | 1 | Open `http://localhost:8010/api/version` in a browser tab | JSON like `{"version":"0.1.0"}` is shown; note the value | [ ] Pass [ ] Fail |
| 2 | 1 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading, the note form and the footer at the bottom | [ ] Pass [ ] Fail |
| 3 | 1 | Read the footer | It reads `Task Notes v0.1.0`, the same value as step 1 | [ ] Pass [ ] Fail |
| 4 | 2 | Open `frontend/package.json` and read its `version` field | It is `0.0.0`, different from the backend's `0.1.0` | [ ] Pass [ ] Fail |
| 5 | 2 | Read the footer at `http://localhost:5183/` | It shows `v0.1.0` (the backend's value), not `v0.0.0` | [ ] Pass [ ] Fail |
| 6 | 2 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no `package.json` import; the value comes from `fetchBackendVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |
| 7 | 3 | Stop only the backend: `docker compose stop backend` | `http://localhost:8010/api/version` no longer answers | [ ] Pass [ ] Fail |
| 8 | 3 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap | [ ] Pass [ ] Fail |
| 9 | 3 | Inspect the footer in the browser dev tools Elements panel | No element with `data-testid="app-version"` exists inside it | [ ] Pass [ ] Fail |
| 10 | 3 | Run `docker compose start backend`, then reload `/` | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |
| 11 | 4 | From the repository root run `npm --prefix frontend test -- AppFooter.test.tsx version.test.ts` | The run passes: no failed test, exit code 0 | [ ] Pass [ ] Fail |
| 12 | 4 | Read the test titles in the output | It lists `shows the backend version once it resolves` and `shows only the app name when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 12 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
