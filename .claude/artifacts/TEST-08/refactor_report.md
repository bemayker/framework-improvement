# Refactor report: TEST-08

Result: 1 improvements applied (10 files examined)

Scope: the feature's changed files (frontend/src/api/{version,config,notes}.ts, version.test.ts, components/AppFooter.tsx and test, LandingPage.test.tsx, e2e helper and specs).

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | frontend/src/components/AppFooter.test.tsx | R1: the null and failure tests asserted right after the mock-call wait, possibly before the promise chain settled (lines 40-41, 49-50) | Excessive complexity (test reliability) | RECOMMENDED | Applied: `await act(async () => undefined)` after the mock-call wait in both tests |
| 2 | e2e/helpers/backendVersion.ts | O1: unchecked `body.version` cast (lines 30-31) | Naming consistency / type safety | OPTIONAL | Not applied, listed as a known improvement |

## R1 verify-by discharge

Command: `npm --prefix frontend test -- src/components/AppFooter.test.tsx` with AppFooter.tsx line 36 mutated to `{` v${version}`}` (guard removed).

- Before the fix: 3 failed, 2 passed. The failure-path and null-path tests failed, so they did not only check the loading state. The mutation also changes the loading render, so it does not prove the settle timing on its own.
- Second probe (before the fix): `setVersion(backendVersion ?? "null")`, which only differs after the promise settles. "no usable version" failed, 1 failed, 4 passed: the null test did observe the settled state in practice.
- After the fix: same line-36 mutation, 3 failed, 2 passed. Mutation reverted.

The fix removes the dependence on microtask ordering, so the tests no longer rely on it.
