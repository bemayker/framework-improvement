# Review scope: BUG-02 (branch feature/BUG-02-cors-trailing-slash)

## Commits
cb2fe74c fix(BUG-02): strip trailing slash from CORS origins

## Changed files (A=added M=modified D=deleted R=renamed)
M	backend/app/core/config.py
A	backend/tests/integration/test_cors_integration.py
M	backend/tests/unit/test_config_unit.py

## Diffstat
 backend/app/core/config.py                         | 10 ++++++--
 backend/tests/integration/test_cors_integration.py | 28 ++++++++++++++++++++++
 backend/tests/unit/test_config_unit.py             | 14 +++++++++++
 3 files changed, 50 insertions(+), 2 deletions(-)
