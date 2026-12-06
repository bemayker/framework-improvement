# UAT Script: TEST-08 Footer shows the app version

The footer shows the backend's version, read at runtime from `GET /api/version`.

## Prerequisites
- Backend running and reachable at the frontend's `VITE_API_BASE_URL` (default http://localhost:8010).
- Frontend running at http://localhost:5183.
- `backend/pyproject.toml` declares `version = "0.1.0"`; `frontend/package.json` declares `"version": "0.0.0"`.
- Frontend dependencies installed (`npm --prefix frontend install`).

## Criterion 1: The footer renders the version string on the landing page
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open http://localhost:8010/api/version in the browser | The page shows `{"version":"0.1.0"}` | [ ] | [ ] |
| 1.2 | Open http://localhost:5183/ | The landing page shows the "Task Notes" heading, the note form and the note list | [ ] | [ ] |
| 1.3 | Scroll to the bottom of the page and read the footer | It reads exactly `Task Notes v0.1.0` | [ ] | [ ] |

## Criterion 2: The version comes from the backend at runtime, not from package.json
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open http://localhost:5183/ and read the footer | It reads `Task Notes v0.1.0`, not `Task Notes v0.0.0` | [ ] | [ ] |
| 2.2 | Open browser developer tools, Network tab, and reload the page | One GET request to `/api/version` appears with status 200 and response `{"version":"0.1.0"}` | [ ] | [ ] |
| 2.3 | Stop the backend, change `version` in backend/pyproject.toml from `0.1.0` to `0.1.1`, run `uv sync --directory backend`, then start the backend again the way it was started before (for example `uv run --directory backend uvicorn app.main:app --port 8010`) | http://localhost:8010/api/version shows `{"version":"0.1.1"}` | [ ] | [ ] |
| 2.4 | Reload http://localhost:5183/ without rebuilding or restarting the frontend | The footer reads `Task Notes v0.1.1`. Revert backend/pyproject.toml to `0.1.0` afterwards | [ ] | [ ] |

## Criterion 3: An unresolved version renders the footer without it
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Stop the backend so http://localhost:8010/api/version does not answer | The endpoint is unreachable | [ ] | [ ] |
| 3.2 | Open http://localhost:5183/ and read the footer | It reads exactly `Task Notes`, with no `v`, no `undefined`, no `null`, no `unknown` and no trailing gap; the footer is still visible | [ ] | [ ] |
| 3.3 | In developer tools, Network tab, set throttling to "Slow 3G", start the backend again and reload the page | While the `/api/version` request is pending the footer reads `Task Notes`; when it completes it changes to `Task Notes v0.1.0` | [ ] | [ ] |

## Criterion 4: A component test asserts both paths
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx src/api/version.test.ts` | The run passes: its summary line reports no failed or errored test, and the command exits 0 | [ ] | [ ] |
| 4.2 | Open frontend/src/components/AppFooter.test.tsx | It contains the tests `renders the backend version once the version request resolves` and `renders the app name without a version when the version request fails` | [ ] | [ ] |

## Summary
| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer renders the version | 3 | | |
| 2. Version from the backend at runtime | 4 | | |
| 3. Unresolved version renders without it | 3 | | |
| 4. Component test covers both paths | 2 | | |

Tester: ______  Date: ______  Overall: [ ] Pass  [ ] Fail
