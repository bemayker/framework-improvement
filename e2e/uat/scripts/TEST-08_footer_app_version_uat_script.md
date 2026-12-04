# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Docker and Docker Compose installed and running.
- Repository checked out locally, on branch `feature/TEST-08-footer-app-version` (or later, on `main`).
- The stack is up from the repo root with `docker compose up -d` (services db, backend on http://localhost:8010, frontend on http://localhost:5183).
- `backend/pyproject.toml` declares the version the footer must show (0.1.0 at the time of writing; read it from that file if it has changed, and substitute it below). `frontend/package.json` declares `0.0.0`, which the footer must not show.
- Chrome or Edge with DevTools (criterion 3).
- Frontend dependencies installed (`npm --prefix frontend install`) for criterion 4.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open http://localhost:5183/ in a browser | The landing page shows the heading Task Notes, the note form and the note list | [ ] Pass [ ] Fail |
| 1.2 | Scroll to the bottom of the page and read the footer | The footer reads exactly `Task Notes v0.1.0` | [ ] Pass [ ] Fail |
| 1.3 | Open DevTools, Network tab, reload the page and select the request whose path is /api/version | Status 200, response body `{"version":"0.1.0"}` (an extra `commit` field is fine if TEST-09 has merged), and the footer's version equals that `version` value | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source, never typed into the component

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` | Its `version` is `0.0.0` | [ ] Pass [ ] Fail |
| 2.2 | Open http://localhost:5183/ and read the footer | It reads `Task Notes v0.1.0`, not `Task Notes v0.0.0`: the footer shows the backend's version and not the frontend bundle's | [ ] Pass [ ] Fail |
| 2.3 | Run `curl http://localhost:8010/api/version` from a terminal | It prints `{"version":"0.1.0"}` (possibly with a `commit` field), the same value the footer shows | [ ] Pass [ ] Fail |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It contains no import of package.json and no version literal such as `0.1.0`; the version comes from `fetchBackendVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Open http://localhost:5183/, open DevTools, Network tab, right-click any request and choose Block request URL, then edit the pattern to `*/api/version` | The pattern appears in the Network request blocking panel, enabled | [ ] Pass [ ] Fail |
| 3.2 | Reload the page and read the footer | It reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, and no extra space after the name | [ ] Pass [ ] Fail |
| 3.3 | Remove the block pattern and reload | The footer reads `Task Notes v0.1.0` again | [ ] Pass [ ] Fail |
| 3.4 | In the Network panel, set throttling to Slow 3G and reload while watching the footer | While /api/version is pending the footer reads `Task Notes`, then changes to `Task Notes v0.1.0` once the response arrives | [ ] Pass [ ] Fail |
| 3.5 | Reset throttling to No throttling | Throttling reads No throttling | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths: version present, and version absent

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | In the output, find the tests `renders the version the backend reports` and `renders the app name alone when the version request fails` | Both are listed as passed | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 14 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
