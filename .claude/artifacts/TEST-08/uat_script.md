# UAT Script: TEST-08 Footer shows the app version from the backend

## Prerequisites

- Backend running on `http://localhost:8010` and frontend dev server on `http://localhost:5183` (per `docs/DEVELOPMENT.md`).
- Browser DevTools available.
- Frontend dependencies installed (for criterion 5).
- The expected version is whatever `curl -s http://localhost:8010/api/version` prints; `0.1.0` below is the value at the time of writing.

## Steps

### Criterion 1: The landing page footer renders the backend's version, fetched at runtime from `GET /api/version`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | In a terminal run `curl -s http://localhost:8010/api/version` | Prints `{"version":"0.1.0"}`; this value is the expected one below | [ ] Pass [ ] Fail |
| 1.2 | Open `http://localhost:5183/` with DevTools open on the Network tab | The landing page shows the `Task Notes` heading and a footer at the bottom | [ ] Pass [ ] Fail |
| 1.3 | In the Network tab, filter on `version` | One `GET` request to `http://localhost:8010/api/version` with status 200 | [ ] Pass [ ] Fail |
| 1.4 | Read the footer text | It reads `Task Notes v0.1.0`, the value from step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend, never typed in and never the frontend `package.json`

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` and read `"version"` | `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open `backend/pyproject.toml` and read `[project] version` | `0.1.0` | [ ] Pass [ ] Fail |
| 2.3 | Open `http://localhost:5183/` | The footer reads `Task Notes v0.1.0`, the backend's value, and not `v0.0.0` | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It has no `package.json` import and no version string literal | [ ] Pass [ ] Fail |

### Criterion 3: Before the request resolves, the footer reads `Task Notes` with no version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | In DevTools, Network tab, set throttling to `Slow 3G` | Throttling is active | [ ] Pass [ ] Fail |
| 3.2 | Reload `http://localhost:5183/` and watch the footer while `GET /api/version` is still pending | The footer reads exactly `Task Notes`, with no `v`, no `undefined`, no `loading` text | [ ] Pass [ ] Fail |
| 3.3 | Wait until the request completes | The footer changes to `Task Notes v0.1.0` | [ ] Pass [ ] Fail |
| 3.4 | Set throttling back to `No throttling` | Throttling is off | [ ] Pass [ ] Fail |

### Criterion 4: When `/api/version` fails or reports `unknown`, the footer reads `Task Notes` with no version

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | In DevTools, open the Network request blocking panel, add the pattern `*/api/version`, and enable blocking | Blocking is enabled | [ ] Pass [ ] Fail |
| 4.2 | Reload `http://localhost:5183/` | The `GET /api/version` request shows as blocked | [ ] Pass [ ] Fail |
| 4.3 | Read the footer | It reads exactly `Task Notes`: no `v`, no `unknown`, no `undefined`, no `null`, no trailing space or empty gap | [ ] Pass [ ] Fail |
| 4.4 | In the Elements panel, select the `<footer>` element | It carries `data-version-state="unavailable"` | [ ] Pass [ ] Fail |
| 4.5 | Remove the blocking pattern and reload | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |

The `unknown` sentinel and malformed-body cases cannot be produced through the UI against a correctly installed backend; they are covered by the unit tests run in criterion 5.

### Criterion 5: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 5.1 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 5.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains a test titled `renders the backend version once it resolves` and one titled `renders the app name without a version when the request fails` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 19 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
