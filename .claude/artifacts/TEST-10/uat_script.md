# UAT script, TEST-10: Footer shows the build commit

Manual walkthrough of the three acceptance criteria. Tick each checkbox when the expected result is observed.

## Prerequisites

- Docker running.
- Chrome or Edge with DevTools (Criterion 2).
- Frontend dependencies installed: `npm --prefix frontend install` (Criterion 3).
- From the repo root, start the stack with the commit set: `BUILD_COMMIT=abc1234def5678 docker compose up -d --build`. The backend is on http://localhost:8010 and the frontend on http://localhost:5183.
- `backend/pyproject.toml` declares version 0.1.0 (substitute its value below if it has changed).
- The footer is identified in the page by `data-testid="app-footer"`, and the commit by `data-testid="app-footer-commit"`.

## Criterion 1: The footer shows the first 7 characters of the commit from GET /api/version, next to the version

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Run `curl http://localhost:8010/api/version` in a terminal | It prints `{"version":"0.1.0","commit":"abc1234def56"}` (the backend cuts the commit to 12 characters) | [ ] | [ ] |
| 1.2 | Open http://localhost:5183/ in a browser | The landing page shows the heading Task Notes, the note form and the note list | [ ] | [ ] |
| 1.3 | Scroll to the footer (`app-footer`) at the bottom of the page and read it | It reads exactly `Task Notes v0.1.0 (abc1234)`: the version, a space, and the first 7 characters of the commit in parentheses (`app-footer-commit` holds `(abc1234)`) | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never undefined or an error

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | On http://localhost:5183/ open DevTools, Network tab, right-click any request, choose Block request URL and edit the pattern to `*/api/version` | The pattern is listed and enabled in the Network request blocking panel | [ ] | [ ] |
| 2.2 | Reload the page and read the footer | It reads exactly `Task Notes`: no commit, no parentheses, no `undefined`, no `null`, no error text, and no `app-footer-commit` element | [ ] | [ ] |
| 2.3 | Remove the block pattern, set throttling to Slow 3G and reload while watching the footer | While /api/version is pending the footer reads `Task Notes`, then changes to `Task Notes v0.1.0 (abc1234)` when the response arrives | [ ] | [ ] |
| 2.4 | Reset throttling to No throttling, then from the repo root restart the stack without the commit: `docker compose up -d --build` with `BUILD_COMMIT` unset, and run `curl http://localhost:8010/api/version` | It prints `"commit":"unknown"` | [ ] | [ ] |
| 2.5 | Reload http://localhost:5183/ and read the footer | It reads exactly `Task Notes v0.1.0`: the version alone, with no `unknown` and no empty parentheses | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | From the repo root run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 3.2 | In the output, find `renders the version and the first 7 characters of the commit`, `renders the app name alone while the version request is pending` and `renders the app name alone when the version request fails` | All three are listed as passed | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed | Result |
|-----------|-------|--------|--------|--------|
| 1. Footer shows the first 7 characters of the commit next to the version | 1.1 to 1.3 | | | |
| 2. Pending or failed request shows no commit, never undefined or an error | 2.1 to 2.5 | | | |
| 3. Component test covers success, pending and failure | 3.1 to 3.2 | | | |

Tester: ____________________  Date: ____________________  Overall result: [ ] Pass  [ ] Fail
