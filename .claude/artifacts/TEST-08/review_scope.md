# Review scope: TEST-08 (branch feature/TEST-08-footer-app-version)

## Commits
04f5f481 test(TEST-08): add UAT scenarios and manual script
c18abe70 test(TEST-08): add E2E test specs
83619332 feat(TEST-08): implement frontend

## Changed files (A=added M=modified D=deleted R=renamed)
A	.claude/artifacts/TEST-08/plan.md
A	.claude/artifacts/TEST-08/uat_script.md
M	e2e/tests/TEST-04_page_footer.spec.ts
A	e2e/tests/TEST-08_footer_app_version.spec.ts
M	e2e/uat/scenarios/TEST-04_page_footer.feature
A	e2e/uat/scenarios/TEST-08_footer_app_version.feature
M	e2e/uat/scripts/TEST-04_page_footer_uat_script.md
A	e2e/uat/scripts/TEST-08_footer_app_version_uat_script.md
A	frontend/src/api/baseUrl.ts
M	frontend/src/api/notes.ts
A	frontend/src/api/version.test.ts
A	frontend/src/api/version.ts
M	frontend/src/components/AppFooter.test.tsx
M	frontend/src/components/AppFooter.tsx
M	frontend/src/components/LandingPage.test.tsx

## Diffstat
 .claude/artifacts/TEST-08/plan.md                  | 170 +++++++++++++++++++++
 .claude/artifacts/TEST-08/uat_script.md            |  70 +++++++++
 e2e/tests/TEST-04_page_footer.spec.ts              |  42 +++--
 e2e/tests/TEST-08_footer_app_version.spec.ts       |  48 ++++++
 e2e/uat/scenarios/TEST-04_page_footer.feature      |   7 +-
 .../scenarios/TEST-08_footer_app_version.feature   |  41 +++++
 e2e/uat/scripts/TEST-04_page_footer_uat_script.md  |  14 +-
 .../TEST-08_footer_app_version_uat_script.md       |  70 +++++++++
 frontend/src/api/baseUrl.ts                        |   5 +
 frontend/src/api/notes.ts                          |   5 +-
 frontend/src/api/version.test.ts                   |  70 +++++++++
 frontend/src/api/version.ts                        |  26 ++++
 frontend/src/components/AppFooter.test.tsx         |  73 ++++++++-
 frontend/src/components/AppFooter.tsx              |  35 ++++-
 frontend/src/components/LandingPage.test.tsx       |  21 ++-
 15 files changed, 660 insertions(+), 37 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
- Section 15, documentation check: README.md, docs/DEVELOPMENT.md
