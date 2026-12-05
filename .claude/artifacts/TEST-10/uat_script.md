# UAT Script: TEST-10 Footer shows the build commit

## Prerequisites
- Docker running; repository root as the working directory.
- `backend/pyproject.toml` at `version = "0.1.0"` (use the current value below if it was bumped).
- Frontend dependencies installed (`npm --prefix frontend ci`) for Criterion 3.

## Criterion 1: The footer shows the first 7 characters of the commit from `GET /api/version`, next to the version

1. Run `BUILD_COMMIT=4c9353034c00befc2248253cd0a797b6b10e7dbb docker compose build backend`, then `docker compose up -d`.
   - Expected: the `db`, `backend` (port 8010) and `frontend` (port 5183) containers are running.
   - [ ] Pass  [ ] Fail
2. Open `http://localhost:8010/api/version` in a browser tab.
   - Expected: the body reads `{"version":"0.1.0","commit":"4c9353034c00"}`.
   - [ ] Pass  [ ] Fail
3. Open `http://localhost:5183/` in another tab and read the footer at the bottom of the landing page.
   - Expected: it reads `Task Notes v0.1.0 (4c93530)`: the version, a space, then exactly seven characters in parentheses.
   - [ ] Pass  [ ] Fail

## Criterion 2: While the request is pending or when it fails, the footer shows the version alone, never `undefined` or an error

4. Run `docker compose stop backend`, then reload `http://localhost:5183/`.
   - Expected: the page loads and the footer reads exactly `Task Notes`, with no `v`, no parentheses, no `undefined`, no `null` and no error text.
   - [ ] Pass  [ ] Fail
5. Run `docker compose build backend` (no `BUILD_COMMIT` exported), then `docker compose up -d backend`, and open `http://localhost:8010/api/version`.
   - Expected: the body reads `{"version":"0.1.0","commit":"unknown"}`.
   - [ ] Pass  [ ] Fail
6. Reload `http://localhost:5183/`.
   - Expected: the footer reads exactly `Task Notes v0.1.0`, with no parentheses and no `unknown`. The stack is left in its default state.
   - [ ] Pass  [ ] Fail

## Criterion 3: A component test covers the success, pending and failure paths

7. From the repository root, run `npm --prefix frontend exec --no -- vitest run src/components/AppFooter.test.tsx src/api/version.test.ts`.
   - Expected: the run passes: its summary line reports no failed or errored test, and the command exits 0.
   - [ ] Pass  [ ] Fail
8. Open `frontend/src/components/AppFooter.test.tsx`.
   - Expected: it contains the tests `shows the first 7 characters of the build commit next to the version`, `reads exactly Task Notes while the version is loading` and `reads exactly Task Notes when the version cannot be resolved`.
   - [ ] Pass  [ ] Fail

## Summary

| Criterion | Steps | Result |
|---|---|---|
| 1. First 7 characters of the commit next to the version | 1-3 | |
| 2. Version alone or bare title while pending, failed or unknown | 4-6 | |
| 3. Component test covers success, pending and failure | 7-8 | |

Overall: [ ] Pass  [ ] Fail
