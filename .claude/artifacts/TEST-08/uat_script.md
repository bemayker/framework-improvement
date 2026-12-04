# UAT Script: TEST-08 Footer shows the app version

The footer shows the backend's version, fetched at runtime from `GET /api/version`. While the request is loading, and when it cannot be resolved, the footer reads exactly `Task Notes`.

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally on branch `feature/TEST-08-footer-app-version` (or later, once merged, on `main`).
- Copy `.env.example` to `.env` in the repository root (defaults are usable as-is for local UAT).
- No other process bound to ports `5183` (frontend) or `8010` (backend).
- Frontend dependencies installed for criterion 4 (`npm --prefix frontend install`).

## Test Environment Setup

1. From the repository root, run:
   ```bash
   docker compose up --build
   ```
2. Wait until the `db`, `backend` (port 8010) and `frontend` (port 5183) services report as started.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `http://localhost:5183` in a browser | The landing page shows the "Task Notes" heading, the note form and, at the bottom, the footer | [ ] Pass [ ] Fail |
| 1.2 | Read the footer | It reads exactly `Task Notes v0.1.0` (the backend's current version) | [ ] Pass [ ] Fail |
| 1.3 | Open `http://localhost:8010/api/version` in a second tab | The body is `{"version":"0.1.0"}`, the same version the footer shows | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source, never a string typed into the component

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` | Its `version` field reads `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open `backend/pyproject.toml` | Its `[project]` `version` reads `0.1.0` | [ ] Pass [ ] Fail |
| 2.3 | Reload `http://localhost:5183` | The footer reads `Task Notes v0.1.0`, the backend's version, not `0.0.0` | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It imports nothing from `package.json` and contains no literal version string; the version comes only from `fetchVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Run `docker compose stop backend` from the repository root | The backend container stops | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or gap | [ ] Pass [ ] Fail |
| 3.3 | In browser dev tools, inspect the footer | The `<footer data-testid="app-footer">` element has no child with `data-testid="app-version"` | [ ] Pass [ ] Fail |
| 3.4 | Run `docker compose start backend`, wait a few seconds, then reload the page | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | From the repository root, run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Read the test titles in the output | They include `renders the backend version once GET /api/version resolves` (version present) and `renders only the app name when the version request fails` (version absent) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 13 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
