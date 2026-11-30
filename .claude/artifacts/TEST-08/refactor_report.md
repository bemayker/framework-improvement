# Refactor report: TEST-08

Gate outcome: 2 improvements applied (7 files examined)

| # | File | Finding | Category | Severity | Proposed Change |
| - | ---- | ------- | -------- | -------- | --------------- |
| 1 | frontend/src/components/AppFooter.test.tsx | Failure-path test asserts before the rejection is handled, so it passes in the loading state (review RECOMMENDED 1) | Test validity | RECOMMENDED | Applied: `await act(async () => {})` before the assertions |
| 2 | e2e/uat/scripts/TEST-04_page_footer_uat_script.md, e2e/uat/scenarios/TEST-04_page_footer.feature | Stale ports 5173, 8000 contradict compose and the new 8010 step (review RECOMMENDED 2) | Naming consistency | RECOMMENDED | Applied: 5183 and 8010 in script lines 8, 17, 23 and feature lines 8, 12 |

Verify by running: with `.catch` in AppFooter.tsx temporarily set to `setVersion("undefined")`, the failure-path test fails ("expected 'Task Notes vundefined' to be 'Task Notes'"), so it covers criterion 3. The temporary change was reverted before commit.

Files created: none.
