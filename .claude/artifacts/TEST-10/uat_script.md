# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites

- Docker and Docker Compose installed and running.
- The stack is started with the commit set: `BUILD_COMMIT=a1b2c3d4e5f6789 docker compose up -d --build` from the repository root.
- Frontend on `http://localhost:5183`, backend on `http://localhost:8010`.
- `backend/pyproject.toml` declares the backend version (read it; the expected value below is called BACKEND_VERSION).
- Frontend dependencies installed (`npm --prefix frontend ci`) for the test steps.

## Steps

| # | Criterion | Step | Expected Result | Pass/Fail |
|---|-----------|------|-----------------|-----------|
| 1 | 1 | Open `http://localhost:8010/api/version` in a browser | The JSON reads `"commit": "a1b2c3d4e5f6"` (12 characters) and the backend's `"version"` | [ ] Pass [ ] Fail |
| 2 | 1 | Navigate to `http://localhost:5183/` | The page shows the `Task Notes` title and the note form | [ ] Pass [ ] Fail |
| 3 | 1 | Scroll to the footer at the bottom of the page | It reads `Task Notes vBACKEND_VERSION (a1b2c3d)`: exactly 7 commit characters, in parentheses, after the version | [ ] Pass [ ] Fail |
| 4 | 2 | Stop the backend only: `docker compose stop backend` | The frontend at `http://localhost:5183/` stays reachable | [ ] Pass [ ] Fail |
| 5 | 2 | Reload `http://localhost:5183/` | The footer reads `Task Notes` with no commit, no `undefined`, no `null` and no error text | [ ] Pass [ ] Fail |
| 6 | 2 | Restart without a commit: with `BUILD_COMMIT` unset in the shell, run `docker compose up -d backend`, then reload `http://localhost:5183/` | The footer reads `Task Notes vBACKEND_VERSION` with no parentheses and no `unknown` | [ ] Pass [ ] Fail |
| 7 | 2 | Note on the pending state: it cannot be held still in a browser by hand, so its check is the component test in step 9 | `renders no commit while the version request is pending` is among the passing test names | [ ] Pass [ ] Fail |
| 8 | 3 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/components/LandingPage.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 9 | 3 | Read the test names in the output (or in `frontend/src/components/AppFooter.test.tsx`) | They include `renders the first 7 characters of the backend commit next to the version`, `renders no commit while the version request is pending` and `renders no commit when the version request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 9 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |

Corrections against the plan's Manual verification plan: none; the steps are carried through unchanged, with the pending-state note (plan Criterion 2 closing sentence) made its own numbered step 7.
