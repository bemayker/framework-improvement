# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Backend running on `http://localhost:8010` via `uv run` (so package metadata is installed), and the frontend dev server on `http://localhost:5183`.
- `frontend/package.json` declares `"version": "0.0.0"` (used in Criterion 2 as the value that must NOT appear).
- Frontend dependencies installed (`npm --prefix frontend ci`) for the test step.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1 | Open `http://localhost:8010/api/version` in a browser tab and note the value | The page shows JSON such as `{"version":"0.1.0"}` | [ ] Pass [ ] Fail |
| 2 | Open `http://localhost:5183/` | The landing page shows the "Task Notes" heading | [ ] Pass [ ] Fail |
| 3 | Scroll to the bottom of the page and read the footer | It reads `Task Notes v` followed by exactly the value noted in step 1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from a single declared source (the backend)

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4 | Open `http://localhost:8010/api/version` and note the reported value | A version value is shown | [ ] Pass [ ] Fail |
| 5 | Open `http://localhost:5183/` and read the footer | Its version equals the backend's value from step 4, and not `0.0.0` from `frontend/package.json` | [ ] Pass [ ] Fail |
| 6 | Open `frontend/src/components/AppFooter.tsx` in an editor | It contains no version literal and no `package.json` import; the version comes from `fetchAppVersion` in `frontend/src/api/version.ts` | [ ] Pass [ ] Fail |

### Criterion 3: When the version cannot be resolved, the footer renders without it

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 7 | Stop the backend (Ctrl+C in its terminal) and open `http://localhost:8010/api/version` | The browser shows a connection error | [ ] Pass [ ] Fail |
| 8 | Open `http://localhost:5183/` and read the footer | It reads exactly `Task Notes`, with no `v`, no `undefined`, no `null` and no trailing gap | [ ] Pass [ ] Fail |
| 9 | In browser DevTools, Elements panel, select the footer | It contains the text `Task Notes` and no `app-version` element | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 10 | From the repository root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] Pass [ ] Fail |
| 11 | Read the test titles in the output | They include `renders the version the backend reports` and `renders only the app name when the version cannot be resolved` | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 11 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
