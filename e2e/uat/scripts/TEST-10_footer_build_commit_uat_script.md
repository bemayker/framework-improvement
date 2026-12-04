# UAT script, TEST-10: Footer shows the build commit

Run the commands from the repository root. Backend: `http://localhost:8010`. Frontend: `http://localhost:5183`.

## Prerequisites

- Docker and Docker Compose are installed and the stack is up: `docker compose up -d --build` (see `docs/DEVELOPMENT.md`).
- Browser DevTools are available.
- For Criterion 3: frontend dependencies installed (`npm --prefix frontend install`).
- The version below (`0.1.0`) is whatever `backend/pyproject.toml` says; substitute yours.

## Criterion 1: the footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `BUILD_COMMIT=1b2117a2a35e0a2cafb6223fdbed8c26b06a9673 docker compose up -d backend` | The backend container is recreated | [ ] | [ ] |
| 1.2 | Run `curl -s http://localhost:8010/api/version` | The body is `{"version":"0.1.0","commit":"1b2117a2a35e"}` | [ ] | [ ] |
| 1.3 | Open `http://localhost:5183/` | The landing page shows the `Task Notes` heading and the footer at the bottom | [ ] | [ ] |
| 1.4 | Read the footer | It reads exactly `Task Notes v0.1.0 (1b2117a)`: the version from step 1.2, then the first 7 characters of its commit in brackets | [ ] | [ ] |
| 1.5 | In the Elements panel select the `<footer>` and expand it | It carries `data-version-state="resolved"` and contains a `<span data-testid="app-footer-commit">` holding ` (1b2117a)` | [ ] | [ ] |
| 1.6 | Real commit: run `BUILD_COMMIT=$(git rev-parse HEAD) docker compose up -d backend`, then `curl -s http://localhost:8010/api/version` | The `commit` is the first 12 characters of `git rev-parse HEAD` (compare with `git rev-parse --short=12 HEAD`) | [ ] | [ ] |
| 1.7 | Reload `http://localhost:5183/` and read the footer | It reads `Task Notes v0.1.0 (` followed by exactly 7 characters and `)`, and those 7 characters equal the output of `git rev-parse --short=7 HEAD`. This is the real-commit path the automated E2E run could only exercise with a stub | [ ] | [ ] |

## Criterion 2: while the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

Prerequisites: the backend runs with a `BUILD_COMMIT` set (from Criterion 1); DevTools open on the Network tab.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Set Network throttling to `Slow 3G` and reload `http://localhost:5183/` | While `GET /api/version` is pending the footer reads exactly `Task Notes`, with no `v`, no brackets, no `undefined` and no loading text | [ ] | [ ] |
| 2.2 | Wait for the request to complete, then set throttling back to `No throttling` | The footer changes to `Task Notes v0.1.0 (` followed by the 7-character commit and `)` | [ ] | [ ] |
| 2.3 | In the Network request blocking panel add the pattern `*/api/version`, enable it and reload | The request shows as blocked and the footer reads exactly `Task Notes`, with no `undefined`, `null`, `unknown`, error text or empty brackets; `<footer>` carries `data-version-state="unavailable"` | [ ] | [ ] |
| 2.4 | Remove the blocking pattern, then run `docker compose up -d backend` with `BUILD_COMMIT` unset in your shell and `.env`, then `curl -s http://localhost:8010/api/version` | The body shows `"commit":"unknown"` | [ ] | [ ] |
| 2.5 | Reload `http://localhost:5183/` and read the footer | It reads exactly `Task Notes v0.1.0`: the version alone, with no `unknown`, no brackets and no `app-footer-commit` span in the Elements panel | [ ] | [ ] |

## Criterion 3: a component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 3.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains the tests `renders the version and the 7-character commit once it resolves`, `renders the app name without a version while the request is pending` and `renders the app name without a version when the request fails` | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer shows the 7-character commit next to the version | 1.1 to 1.7 | | |
| 2. Pending or failed request shows no version or commit, unknown commit shows the version alone | 2.1 to 2.5 | | |
| 3. Component tests cover success, pending and failure | 3.1 to 3.2 | | |

Tester: ______________  Date: ______________  Overall result: [ ] Pass  [ ] Fail
