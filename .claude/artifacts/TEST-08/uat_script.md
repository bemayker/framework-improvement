# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running; the stack is up (`docker compose up -d` at the repo root).
- Frontend on `http://localhost:5183`, backend on `http://localhost:8010`.
- `backend/pyproject.toml` declares the backend version (read it; the expected value below is called BACKEND_VERSION, `0.1.0` at the time of writing).
- `frontend/package.json` still has `"version": "0.0.0"`.
- Frontend dependencies installed (`npm --prefix frontend ci`) for the test steps.

## Steps

| # | Criterion | Step | Expected Result | Pass/Fail |
|---|-----------|------|-----------------|-----------|
| 1 | 1 | Open `http://localhost:5183/` in a browser | The landing page shows the heading `Task Notes` | [ ] Pass [ ] Fail |
| 2 | 1 | Scroll to the bottom of the page | The footer reads `Task Notes v` followed by BACKEND_VERSION | [ ] Pass [ ] Fail |
| 3 | 2 | Open `http://localhost:8010/api/version` in a browser tab | The page shows `{"version":"<BACKEND_VERSION>"}` | [ ] Pass [ ] Fail |
| 4 | 2 | Open `http://localhost:5183/` | The footer reads `Task Notes v<BACKEND_VERSION>`, the backend's value, and nowhere reads `v0.0.0` | [ ] Pass [ ] Fail |
| 5 | 2 | Open DevTools, Network, and reload `http://localhost:5183/` | A GET request to `http://localhost:8010/api/version` appears with status 200, proving the value is fetched at runtime | [ ] Pass [ ] Fail |
| 6 | 2 | Open `frontend/src/components/AppFooter.tsx` | It contains no `package.json` import and no literal version string | [ ] Pass [ ] Fail |
| 7 | 3 | Stop the backend only: `docker compose stop backend` | `http://localhost:8010/api/version` no longer answers | [ ] Pass [ ] Fail |
| 8 | 3 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, no trailing space or gap | [ ] Pass [ ] Fail |
| 9 | 3 | Run `docker compose start backend`, then hard reload `http://localhost:5183/` and watch the footer | It shows `Task Notes`, then `Task Notes v<BACKEND_VERSION>` once the request resolves; it is never blank | [ ] Pass [ ] Fail |
| 10 | 4 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | 4 | Read `frontend/src/components/AppFooter.test.tsx` | It holds `renders the version the backend reports, not the frontend package version` (present path) and `renders the app name alone when the version request fails` (absent path) | [ ] Pass [ ] Fail |
| 12 | 5 | With the backend running, open `http://localhost:8010/api/version` | The body is `{"version":"<BACKEND_VERSION>"}`, matching `backend/pyproject.toml` | [ ] Pass [ ] Fail |
| 13 | 5 | Run `uv run --directory backend pytest -q tests/integration/test_version_integration.py` against the run's database | The run passes: no failed or errored test on its summary line, exit code 0 | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
