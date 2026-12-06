# Review scope: BUG-02 (branch feature/BUG-02-cors-trailing-slash)

## Commits
e0a0e196 fix(BUG-02): normalize trailing slash in CORS_ORIGINS entries

## Changed files (A=added M=modified D=deleted R=renamed)
M	backend/app/core/config.py
M	backend/tests/unit/test_config_unit.py
M	backend/tests/unit/test_main_unit.py

## Diffstat
 backend/app/core/config.py             | 11 +++++++++--
 backend/tests/unit/test_config_unit.py | 15 +++++++++++++++
 backend/tests/unit/test_main_unit.py   | 17 +++++++++++++++++
 3 files changed, 41 insertions(+), 2 deletions(-)
