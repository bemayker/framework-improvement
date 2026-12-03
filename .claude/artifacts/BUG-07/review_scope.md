# Review scope: BUG-07 (branch feature/BUG-07-health-service-field)

## Commits
16284ab2 fix(BUG-07): health endpoint names the service

## Changed files (A=added M=modified D=deleted R=renamed)
M	backend/app/routers/health.py
M	backend/app/schemas/health.py
M	backend/tests/integration/test_health_integration.py
A	docs/issues/BUG-07.md

## Diffstat
 backend/app/routers/health.py                        |  5 +++++
 backend/app/schemas/health.py                        |  1 +
 backend/tests/integration/test_health_integration.py | 18 ++++++++++++++++++
 docs/issues/BUG-07.md                                | 18 ++++++++++++++++++
 4 files changed, 42 insertions(+)
