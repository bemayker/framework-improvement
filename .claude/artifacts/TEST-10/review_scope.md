# Review scope: TEST-10 (branch feature/TEST-10-footer-build-commit)

## Commits
e8a562ac test(TEST-10): add UAT scenarios and manual script
7f344bc2 test(TEST-10): add E2E specs
949e1e60 feat(TEST-10): Footer shows the build commit

## Changed files (A=added M=modified D=deleted R=renamed)
A	.claude/artifacts/TEST-10/uat_script.md
M	e2e/tests/TEST-08_footer_app_version.spec.ts
A	e2e/tests/TEST-10_footer_build_commit.spec.ts
A	e2e/uat/scenarios/TEST-10_footer_build_commit.feature
A	e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
M	frontend/src/api/version.test.ts
M	frontend/src/api/version.ts
M	frontend/src/components/AppFooter.test.tsx
M	frontend/src/components/AppFooter.tsx
M	frontend/src/components/LandingPage.test.tsx

## Diffstat
 .claude/artifacts/TEST-10/uat_script.md            | 46 ++++++++++++++++++++++
 e2e/tests/TEST-08_footer_app_version.spec.ts       |  3 +-
 e2e/tests/TEST-10_footer_build_commit.spec.ts      | 37 +++++++++++++++++
 .../scenarios/TEST-10_footer_build_commit.feature  | 36 +++++++++++++++++
 .../TEST-10_footer_build_commit_uat_script.md      | 46 ++++++++++++++++++++++
 frontend/src/api/version.test.ts                   | 26 +++++++++++-
 frontend/src/api/version.ts                        | 32 +++++++++++++--
 frontend/src/components/AppFooter.test.tsx         | 23 ++++++++++-
 frontend/src/components/AppFooter.tsx              | 15 +++++--
 frontend/src/components/LandingPage.test.tsx       |  5 ++-
 10 files changed, 258 insertions(+), 11 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
- Section 15, documentation check: README.md, docs/DEVELOPMENT.md
