# UAT Script: TEST-10 Footer shows the build commit

Every browser step runs against the stack started from the repository root; the test step runs from the repository root too.

## Prerequisites

- Docker is available and the stack can be built with `docker compose up -d --build`.
- The frontend is served on `http://localhost:5183` and the backend on `http://localhost:8010`.
- A browser with dev tools.
- Frontend dependencies installed for Criterion 3: `npm --prefix frontend install`.

## Criterion 1: The footer shows the first 7 characters of the commit next to the version

Prerequisite: start the stack with a known commit: `BUILD_COMMIT=0123456789abcdef0123456789abcdef01234567 docker compose up -d --build`.

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 1.1 | Open `http://localhost:8010/api/version` in a browser | The JSON shows `"commit": "0123456789ab"` and a `version` (for example `0.1.0`) | [ ] | [ ] |
| 1.2 | Open `http://localhost:5183/` | The landing page loads with the "Task Notes" heading | [ ] | [ ] |
| 1.3 | Read the footer at the bottom of the page | It reads `Task Notes v0.1.0 (0123456)`: the version from step 1.1, then the first 7 characters of the commit in parentheses | [ ] | [ ] |
| 1.4 | Open the browser dev tools and inspect the footer | A span with `data-testid="app-footer-commit"` holds ` (0123456)` and sits right after the `app-footer-version` span | [ ] | [ ] |

## Criterion 2: Pending or failed request shows the version alone, never `undefined` or an error

Prerequisite: the stack from Criterion 1 is running.

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 2.1 | Run `docker compose stop backend`, then open `http://localhost:5183/` | The footer reads `Task Notes` alone: no version, no commit, no `undefined`, `null` or error text | [ ] | [ ] |
| 2.2 | Run `docker compose start backend`. Open `http://localhost:5183/` with dev tools, Network open, and reload once so the `api/version` request is listed. Right-click that request, choose "Block request URL", then reload the page | The page itself still loads with the "Task Notes" heading, and the footer reads `Task Notes` with no version, no commit and no error text while the blocked request fails | [ ] | [ ] |
| 2.3 | Unblock the URL (Network, Network request blocking, remove the `api/version` entry). Rebuild the backend without a commit: `docker compose up -d --build backend` with `BUILD_COMMIT` unset in the shell, then open `http://localhost:8010/api/version` | The JSON shows `"commit": "unknown"` | [ ] | [ ] |
| 2.4 | Reload `http://localhost:5183/` | The footer reads `Task Notes v0.1.0`: the version alone, no parentheses, never `(unknown)`; no `app-footer-commit` span in dev tools | [ ] | [ ] |

## Criterion 3: A component test covers the success, pending and failure paths

| # | Step | Expected result | Pass | Fail |
|---|------|-----------------|------|------|
| 3.1 | Run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test and the command exits 0 | [ ] | [ ] |
| 3.2 | Read the test names in the output (add `--reporter=verbose` if they are not listed) | They include `renders the first 7 characters of the commit next to the version once the version request resolves`, `renders the app name without a version or commit while the version request is pending` and `renders the app name without a version or commit when the version request fails` | [ ] | [ ] |

## Summary

| Criterion | Steps | Result |
|-----------|-------|--------|
| 1. Short commit next to the version | 1.1 to 1.4 | [ ] Pass  [ ] Fail |
| 2. Pending or failed request, unknown commit | 2.1 to 2.4 | [ ] Pass  [ ] Fail |
| 3. Component test covers all paths | 3.1 to 3.2 | [ ] Pass  [ ] Fail |

Tester: ________  Date: ________  Overall: [ ] Pass  [ ] Fail
