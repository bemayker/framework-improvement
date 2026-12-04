# Review scope: BUG-02 (branch feature/BUG-02-cors-trailing-slash)

## Commits
a9b0a748 fix(BUG-02): CORS origin with a trailing slash matches the browser origin

## Changed files (A=added M=modified D=deleted R=renamed)
M	backend/app/core/config.py
A	backend/tests/integration/test_main_integration.py
M	backend/tests/unit/test_config_unit.py

## Diffstat
 backend/app/core/config.py                         | 11 +++++++++--
 backend/tests/integration/test_main_integration.py | 22 ++++++++++++++++++++++
 backend/tests/unit/test_config_unit.py             | 14 ++++++++++++++
 3 files changed, 45 insertions(+), 2 deletions(-)
