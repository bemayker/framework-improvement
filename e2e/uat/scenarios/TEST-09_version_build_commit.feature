Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the repository is checked out at the feature branch
    And port 8010 is free

  Scenario: AC1 GET /api/version returns 200 with version and commit strings
    Given the backend runs with BUILD_COMMIT unset
    When a client sends GET /api/version
    Then the status is 200
    And the body has a string "version" and a string "commit"

  Scenario: AC2 commit comes from BUILD_COMMIT
    Given the backend runs with BUILD_COMMIT set to "abc123"
    When a client sends GET /api/version
    Then "commit" is "abc123"

  Scenario: AC2 commit defaults to unknown when BUILD_COMMIT is unset
    Given the backend runs with BUILD_COMMIT unset
    When a client sends GET /api/version
    Then "commit" is "unknown"

  Scenario: AC2 commit defaults to unknown when BUILD_COMMIT is blank
    Given the backend runs with BUILD_COMMIT set to an empty value
    When a client sends GET /api/version
    Then "commit" is "unknown"

  Scenario: AC2 edge case, a 40-character sha is truncated to 12 characters
    Given the backend runs with BUILD_COMMIT set to "0123456789abcdef0123456789abcdef01234567"
    When a client sends GET /api/version
    Then "commit" is "0123456789ab"

  Scenario: AC3 the response body is defined by a Pydantic schema
    Given the backend runs
    When a client sends GET /openapi.json
    Then the 200 response of /api/version references "VersionResponse"
    And "VersionResponse" lists string properties "version" and "commit"

  Scenario: AC4 unit and integration tests cover the set and unset commit paths
    When the tests in backend/tests/unit/test_version_service_unit.py, backend/tests/unit/test_config_unit.py and backend/tests/integration/test_version_integration.py are run
    Then the summary line reports no failed or errored test
    And the command exits 0
