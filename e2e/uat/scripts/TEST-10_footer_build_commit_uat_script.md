# UAT script, TEST-10: Footer shows the build commit

Base URL for every UI step: `http://localhost:5183`. The version below is whatever `backend/pyproject.toml` declares; `0.1.0` is today's value.

## Prerequisites

- Docker running; repository root as working directory.
- The backend must be built with a commit so the footer can show one. Build it with `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build backend`, the same way TEST-09's UAT script does. No automated live run has covered this path yet, because every environment today returns `unknown`, so this script is the first live check of it.
- Frontend reachable at `http://localhost:5183`, backend reachable at `http://localhost:8010` (the default `API_BASE_URL` in `frontend/src/api/baseUrl.ts`, or the `VITE_API_BASE_URL` you set).
- Chrome with DevTools (Criterion 2).
- `npm --prefix frontend install` done (Criterion 3).

## Criterion 1: The footer shows the first 7 characters of the commit from GET /api/version, next to the version

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Run `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build backend` | The backend container reports running | [ ] | [ ] |
| 1.2 | Open `http://localhost:8010/api/version` in the browser | The JSON reads `{"version":"0.1.0","commit":"0123456789ab"}` | [ ] | [ ] |
| 1.3 | Navigate to `http://localhost:5183/` | The landing page shows the `Task Notes` heading and the footer at the bottom | [ ] | [ ] |
| 1.4 | Read the footer | It reads exactly `Task Notes v0.1.0 (0123456)`: the version, a space, then the first 7 characters of the commit in parentheses | [ ] | [ ] |
| 1.5 | In DevTools, inspect the footer | A `span` with `data-testid="app-footer-commit"` holds ` (0123456)`, right after the `app-footer-version` span | [ ] | [ ] |
| 1.6 | Run `docker compose up -d --build backend` with `BUILD_COMMIT` unset in your shell and not in `.env`, then reload `http://localhost:5183/` | The footer reads exactly `Task Notes v0.1.0`, with no `unknown`, no `unknow` and no empty `()` (decision D2) | [ ] | [ ] |

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never undefined or an error

Before this block, repeat steps 1.1 and 1.2 so the backend reports a commit again.

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | In DevTools, open the Network tab, then Network request blocking, add the pattern `*/api/version`, enable it, and reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no version, no commit, no `undefined`, no `null`, no error text (decision D1: the version and commit arrive together, so neither exists after a failure) | [ ] | [ ] |
| 2.2 | Disable the blocking pattern, set network throttling to `Slow 3G`, and reload `http://localhost:5183/` | While the `/api/version` request is listed as pending, the footer reads `Task Notes` only; once it completes the footer becomes `Task Notes v0.1.0 (0123456)`, with no intermediate `undefined` text at any point | [ ] | [ ] |
| 2.3 | Set throttling back to `No throttling` | Nothing else on the page changes | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 3.2 | Run the same command with `--reporter=verbose` | The output lists `renders the first 7 characters of the commit next to the version`, `renders no commit and no undefined text while the version request is pending` and `renders no commit and no error text when the version request fails`, each passing | [ ] | [ ] |
| 3.3 | Run `npm --prefix frontend test -- src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |

## Summary

| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Commit next to the version | 1.1 to 1.6 | | |
| 2. Pending or failed shows the version alone | 2.1 to 2.3 | | |
| 3. Component test covers success, pending, failure | 3.1 to 3.3 | | |

Overall result: [ ] PASS  [ ] FAIL

Tester: ____________  Date: ____________
