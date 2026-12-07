# Review scope: TEST-10 (branch feature/TEST-10-footer-build-commit)

## Commits
2d21c1ee test(TEST-10): UAT scenarios and manual script
a61a872b feat(TEST-10): footer shows the build commit

## Changed files (A=added M=modified D=deleted R=renamed)
A	.claude/artifacts/TEST-10/uat_script.md
A	e2e/uat/scenarios/TEST-10_footer_build_commit.feature
A	e2e/uat/scripts/TEST-10_footer_build_commit_uat_script.md
M	frontend/src/api/version.test.ts
M	frontend/src/api/version.ts
M	frontend/src/components/AppFooter.test.tsx
M	frontend/src/components/AppFooter.tsx
M	frontend/src/components/LandingPage.test.tsx

## Diffstat
 .claude/artifacts/TEST-10/uat_script.md            | 43 +++++++++++++
 .../scenarios/TEST-10_footer_build_commit.feature  | 42 ++++++++++++
 .../TEST-10_footer_build_commit_uat_script.md      | 43 +++++++++++++
 frontend/src/api/version.test.ts                   | 75 +++++++++++++++++++---
 frontend/src/api/version.ts                        | 40 ++++++++----
 frontend/src/components/AppFooter.test.tsx         | 67 +++++++++++++++----
 frontend/src/components/AppFooter.tsx              | 20 ++++--
 frontend/src/components/LandingPage.test.tsx       | 13 ++--
 8 files changed, 300 insertions(+), 43 deletions(-)

## Not yet due at review time
- Phase F, refactor gate: no planned files (modifies existing ones; Phase H reviews any file it adds)
- Phase G, UAT generation: e2e/uat/scenarios//, e2e/uat/scripts//, .claude/artifacts/TEST-10/uat_script.md
- Section 15, documentation check: README.md, docs/DEVELOPMENT.md
