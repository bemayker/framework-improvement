# Review scope: BUG-02 (branch feature/BUG-02-cors-trailing-slash)

## Commits
8b5b3538 fix(BUG-02): CORS origin with a trailing slash silently blocks the frontend

## Changed files (A=added M=modified D=deleted R=renamed)
M	backend/app/core/config.py
M	backend/tests/unit/test_config_unit.py
M	backend/tests/unit/test_main_unit.py

## Diffstat
 backend/app/core/config.py             | 12 ++++++++++--
 backend/tests/unit/test_config_unit.py | 14 ++++++++++++++
 backend/tests/unit/test_main_unit.py   | 18 ++++++++++++++++++
 3 files changed, 42 insertions(+), 2 deletions(-)
