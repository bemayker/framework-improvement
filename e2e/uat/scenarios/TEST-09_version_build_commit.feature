Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the repository root is the working directory
    And no BUILD_COMMIT is set in the environment or in .env

  Scenario: Criterion 1, the version endpoint returns 200 with version and commit
    Given the backend is running on http://localhost:8010
    When a client sends GET /api/version
    Then the status is 200
    And the body has exactly the string fields "version" and "commit"

  Scenario: Criterion 2, commit defaults to unknown when BUILD_COMMIT is unset
    Given the backend was built without BUILD_COMMIT
    When a client sends GET /api/version
    Then the commit is "unknown"

  Scenario: Criterion 2, commit comes from BUILD_COMMIT when set to a short value
    Given the backend was built with BUILD_COMMIT "abc1234"
    When a client sends GET /api/version
    Then the commit is "abc1234"

  Scenario: Criterion 2 edge case, a value over 12 characters is cut to its first 12
    Given the backend was built with BUILD_COMMIT "0123456789abcdef0123456789abcdef01234567"
    When a client sends GET /api/version
    Then the commit is "0123456789ab"

  Scenario: Criterion 2, the router holds no commit literal
    When the file backend/app/routers/version.py is opened
    Then it contains no commit literal
    And it calls get_build_commit()

  Scenario: Criterion 3, the response body is defined by a Pydantic schema
    Given the backend is running on http://localhost:8010
    When a client opens http://localhost:8010/docs
    Then GET /api/version shows the VersionResponse schema with string properties "version" and "commit"
    And backend/app/schemas/version.py declares version: str and commit: str

  Scenario: Criterion 4, the unit and integration tests cover the set and unset commit paths
    When the tests in tests/unit/test_config_unit.py, tests/unit/test_version_service_unit.py and tests/integration/test_version_integration.py run
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And test_get_build_commit_truncates_full_sha_to_first_twelve_characters is listed as PASSED
    And test_get_build_commit_returns_unknown_when_unset is listed as PASSED
    And test_get_version_returns_truncated_commit_when_build_commit_set is listed as PASSED
    And test_get_version_returns_unknown_commit_when_build_commit_unset is listed as PASSED
