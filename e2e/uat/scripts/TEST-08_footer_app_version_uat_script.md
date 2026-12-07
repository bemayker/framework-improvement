# UAT Script, TEST-08: Footer shows the app version

Tester: ____________  Date: ____________  Build/commit: ____________

## Prerequisites
- The stack is running (`docker compose up -d --build` from the repo root): backend on http://localhost:8010, frontend on http://localhost:5183.
- Chrome with DevTools available.
- For Criterion 4: frontend dependencies installed (`npm --prefix frontend install`).
- Expected backend version: the `version` in `backend/pyproject.toml` (`0.1.0` at planning time). Substitute the current value if it differs.

## Criterion 1: The footer renders the version string on the landing page
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 1.1 | Open `http://localhost:8010/api/version` in the browser | The JSON body reads `{"version":"0.1.0"}` | [ ] | [ ] |
| 1.2 | Open `http://localhost:5183/` | The landing page shows the `Task Notes` heading and the note form | [ ] | [ ] |
| 1.3 | Scroll to the footer at the bottom of the page | The footer reads `Task Notes v0.1.0` | [ ] | [ ] |

## Criterion 2: The version comes from the backend at runtime
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 2.1 | Open `frontend/package.json` | Its `"version"` is `0.0.0`, which differs from the backend's `0.1.0` | [ ] | [ ] |
| 2.2 | Open `http://localhost:5183/` with DevTools on the Network tab | A `GET` request to `http://localhost:8010/api/version` appears with status 200 | [ ] | [ ] |
| 2.3 | Read the footer | It reads `Task Notes v0.1.0`, the backend's value, not `v0.0.0` | [ ] | [ ] |
| 2.4 | Open `frontend/src/components/AppFooter.tsx` | It contains no version literal and no `package.json` import | [ ] | [ ] |

## Criterion 3: When the version cannot be resolved the footer renders without it
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 3.1 | Run `docker compose stop backend` from the repo root | The command reports the backend container stopped | [ ] | [ ] |
| 3.2 | Reload `http://localhost:5183/` | The footer reads exactly `Task Notes`: no `v`, no `undefined`, no `null`, no `unknown`, no trailing gap | [ ] | [ ] |
| 3.3 | Run `docker compose start backend` and reload the page | The footer again reads `Task Notes v0.1.0` | [ ] | [ ] |

## Criterion 4: A component test asserts both paths
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 4.1 | Run `npm --prefix frontend test -- src/components/AppFooter.test.tsx` | The run passes: the summary line reports no failed or errored test and the command exits 0; the tests `renders the version returned by the backend` and `renders only the app name when the version request fails` are listed | [ ] | [ ] |

## Criterion 5: Before the version request resolves, the footer shows the app name only
| # | Step | Expected result | Pass | Fail |
|---|---|---|---|---|
| 5.1 | Open DevTools on `http://localhost:5183/`, Network tab, set throttling to `Slow 3G` | Throttling is active | [ ] | [ ] |
| 5.2 | Reload the page and watch the footer while `/api/version` is pending | The footer reads `Task Notes` (never blank), then changes to `Task Notes v0.1.0` when the request completes | [ ] | [ ] |
| 5.3 | Set throttling back to `No throttling` | Throttling is off | [ ] | [ ] |

## Summary
| Criterion | Steps | Passed | Failed |
|---|---|---|---|
| 1. Footer renders the version | 3 | | |
| 2. Version comes from the backend | 4 | | |
| 3. Unresolvable version omitted | 3 | | |
| 4. Component test covers both paths | 1 | | |
| 5. Loading state shows app name only | 3 | | |

Overall result: [ ] PASS  [ ] FAIL

Notes: ______________________________________________
