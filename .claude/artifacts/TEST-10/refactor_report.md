# Refactor report: TEST-10

Result: 1 improvements applied (6 files examined)

Files examined: frontend/src/components/AppFooter.test.tsx, frontend/src/components/AppFooter.tsx, frontend/src/api/version.ts, frontend/src/api/version.test.ts, frontend/src/components/LandingPage.test.tsx, e2e/tests/TEST-10_footer_build_commit.spec.ts

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | frontend/src/components/AppFooter.test.tsx | Failure-path and unknown-version tests (:64, :98, :107) wait only for the mock to have been called, which is true at first check, so they can assert before the rejection settles (review RECOMMENDED 1) | Naming consistency / test robustness | RECOMMENDED | Applied: shared `settlePendingPromises` (act flush) replaces the three waitFor calls |

Verify by running (review RECOMMENDED 1): AppFooter.tsx catch temporarily changed to render a visible error string, then `npm --prefix frontend test -- src/components/AppFooter.test.tsx`.
- Before the change: 2 failed, 7 passed. Both failure-path tests failed on 'Task Notes vERRORTEXT', so the predicted gap did not occur: waitFor's polling tick already let the rejection settle.
- After the change: 2 failed, 7 passed, same two tests. The settlement is now explicit rather than incidental.
- AppFooter.tsx restored; it is unchanged by this gate.

OPTIONAL findings, not gate input (known improvements): duplicated pending and failure tests and a misleading test name; no design source for the commit segment format (Design Reference NONE).
