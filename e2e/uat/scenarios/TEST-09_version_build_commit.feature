Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: Version endpoint returns 200 with version and commit
    When a client requests GET /api/version
    Then the status is 200
    And the body has the string fields "version" and "commit"

  Scenario: Commit defaults to unknown when BUILD_COMMIT is unset
    Given BUILD_COMMIT is unset
    When a client requests GET /api/version
    Then "commit" is "unknown"

  Scenario: Commit comes from BUILD_COMMIT when set
    Given BUILD_COMMIT is "abc1234"
    When a client requests GET /api/version
    Then "commit" is "abc1234"

  Scenario: Response is described by a Pydantic schema
    When a client opens /openapi.json
    Then the schema "VersionResponse" lists "version" and "commit" as strings

  Scenario: Version tests cover the set and unset paths
    When the tests in "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_config_unit.py" and "backend/tests/integration/test_version_integration.py" run
    Then the run reports no failed or errored test and the command exits 0

  Scenario: A BUILD_COMMIT longer than 12 characters is truncated (edge case)
    Given BUILD_COMMIT is "0123456789abcdef0123456789abcdef01234567"
    When a client requests GET /api/version
    Then "commit" is "0123456789ab"

  Scenario: A BUILD_COMMIT of 12 characters is unchanged (edge case)
    Given BUILD_COMMIT is "0123456789ab"
    When a client requests GET /api/version
    Then "commit" is "0123456789ab"
