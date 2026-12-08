# UAT Script: TEST-08 Footer shows the backend's app version

## Prerequisites

- Docker and Docker Compose installed and running; dependencies installed (`npm --prefix frontend install`).
- Repository checked out on branch `feature/TEST-08-footer-app-version` (or `main` once merged).
- The stack is running: `docker compose up --build` from the repository root, frontend at http://localhost:5183 and backend at http://localhost:8010.
- Chrome with DevTools available.
- The expected version is whatever `curl -s http://localhost:8010/api/version` returns. `0.1.0` below is the value at the time of writing; read the real value in step 3.

## Steps

| # | Criterion | Step | Expected Result | Pass/Fail |
|---|-----------|------|-----------------|-----------|
| 1 | 1 | Open http://localhost:5183/ | The "Task Notes" heading, the note form and a footer at the bottom of the page are shown | [ ] Pass [ ] Fail |
| 2 | 1 | Read the footer | It reads `Task Notes v` followed by the backend's version (`Task Notes v0.1.0` at the time of writing) | [ ] Pass [ ] Fail |
| 3 | 2 | Run `curl -s http://localhost:8010/api/version` | It prints a JSON body such as `{"version":"0.1.0"}`; note the value | [ ] Pass [ ] Fail |
| 4 | 2 | Open `frontend/package.json` and read its `version` field | It is a different value from step 3 (`0.0.0` at the time of writing) | [ ] Pass [ ] Fail |
| 5 | 2 | Open http://localhost:5183/ and read the footer | It shows the value from step 3, not the value from step 4 | [ ] Pass [ ] Fail |
| 6 | 2 | In DevTools, Network, reload the page and filter on `version` | One `GET http://localhost:8010/api/version` request with status 200 is listed | [ ] Pass [ ] Fail |
| 7 | 3 | In DevTools, Network, right-click the `version` request from `localhost:8010` and choose "Block request URL" | The URL is added to the request blocking list | [ ] Pass [ ] Fail |
| 8 | 3 | Reload the page | The footer reads `Task Notes · version unavailable`, with no `undefined`, no `null` and nothing after a bare `v` | [ ] Pass [ ] Fail |
| 9 | 3 | Remove the block and reload | The footer shows `Task Notes v` and the version from step 3 again | [ ] Pass [ ] Fail |
| 10 | 4 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: no failed or errored test is reported and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | 5 | In DevTools, Network, set throttling to "Slow 3G" and reload | While the `version` request is pending, the footer reads `Task Notes` with no `v` after it | [ ] Pass [ ] Fail |
| 12 | 5 | Wait for the request to finish, then set throttling back to "No throttling" | The footer changes to `Task Notes v` and the version from step 3 | [ ] Pass [ ] Fail |
| 13 | 6 | Run `curl -s -i http://localhost:8010/api/version` | Status line `HTTP/1.1 200 OK` and a JSON body whose `version` equals `version` in `backend/pyproject.toml` | [ ] Pass [ ] Fail |
| 14 | 7 | Open `.claude/artifacts/TEST-08/plan.md` and read `## Plan Overview` and `## Backend Plan` | Both state that no backend file changes because `GET /api/version` already exists | [ ] Pass [ ] Fail |
| 15 | 7 | Run `git diff --stat origin/main...feature/TEST-08-footer-app-version -- backend/` | No backend file is listed | [ ] Pass [ ] Fail |

Note for step 11: the loading state is short-lived in a browser. Its authoritative check is the unit test `shows only the app name while the version request is pending`, which step 10 runs.

## Summary

| Item | Result |
|------|--------|
| Total steps | 15 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
