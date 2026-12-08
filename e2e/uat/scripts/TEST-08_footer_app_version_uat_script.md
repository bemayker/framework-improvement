# UAT Script: TEST-08 Footer shows the app version

## Prerequisites

- Backend running on `http://localhost:8010`: `uv run --directory backend uvicorn app.main:app --port 8010`, with `CORS_ORIGINS` including `http://localhost:5183`.
- Frontend dev server on `http://localhost:5183`: `npm --prefix frontend run dev`.
- Frontend dependencies installed (`npm --prefix frontend install`).
- Reference values to compare against: `[project].version` in `backend/pyproject.toml` (`0.1.0` at the time of writing) and `"version"` in `frontend/package.json` (`0.0.0`). Read them from the files; a later bump changes the expected text, not this script.

## Steps

### Criterion 1: The footer renders the version string on the landing page

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 1.1 | Open `backend/pyproject.toml` and note the `version = ` line under `[project]` | A version is shown (`0.1.0` today) | [ ] Pass [ ] Fail |
| 1.2 | In a browser, open `http://localhost:5183/` | The landing page shows the "Task Notes" heading and, at the bottom, the footer | [ ] Pass [ ] Fail |
| 1.3 | Read the footer | It reads exactly `Task Notes v` followed by the version from step 1.1 | [ ] Pass [ ] Fail |

### Criterion 2: The version comes from the backend at runtime, not from frontend/package.json

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 2.1 | Open `frontend/package.json` and note its `"version"` | It differs from the backend's version (`0.0.0` today) | [ ] Pass [ ] Fail |
| 2.2 | Open `http://localhost:8010/api/version` in the browser | The JSON body is `{"version":"<backend version>"}` (`0.1.0` today) | [ ] Pass [ ] Fail |
| 2.3 | Open `http://localhost:5183/` and read the footer | It shows the backend's version, not the one from step 2.1 | [ ] Pass [ ] Fail |
| 2.4 | Open the browser devtools Network tab and reload `http://localhost:5183/` | One `GET` request to `http://localhost:8010/api/version` with status 200 appears | [ ] Pass [ ] Fail |
| 2.5 | Optional partial-deploy check: stop the backend, change `version` in `backend/pyproject.toml` (for example to `0.1.1`), run `uv sync --directory backend`, restart the backend, and reload the page without rebuilding the frontend | The footer shows the new backend version. Revert the version change afterwards | [ ] Pass [ ] Fail |

### Criterion 3: An unresolved version renders the app name alone

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 3.1 | Stop the backend (nothing listening on port 8010) and open `http://localhost:5183/` | The page loads and the footer is visible | [ ] Pass [ ] Fail |
| 3.2 | Read the footer | It reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing space or empty gap | [ ] Pass [ ] Fail |
| 3.3 | In devtools, inspect the footer element | It has no `app-footer-version` child element | [ ] Pass [ ] Fail |
| 3.4 | Start the backend again and reload the page | The footer reads `Task Notes v` followed by the backend version (the loading state before the response arrives is also `Task Notes` alone, so the version simply appears) | [ ] Pass [ ] Fail |

### Criterion 4: A component test asserts both paths

| # | Step | Expected Result | Pass/Fail |
|---|------|------------------|-----------|
| 4.1 | Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] Pass [ ] Fail |
| 4.2 | Open `frontend/src/components/AppFooter.test.tsx` | It contains a test named `renders the version reported by the backend` (version present) and one named `renders only the app name when the version request fails` (version absent). `frontend/src/components/AppFooter.tsx` contains no import of `package.json` (the test file may import it, to compare against the backend's version) | [ ] Pass [ ] Fail |

## Summary

| Item | Result |
|------|--------|
| Total steps | 14 |
| Passed | ___ |
| Failed | ___ |
| Tester | ___________________ |
| Date | ___________________ |
| Notes | ___________________ |
