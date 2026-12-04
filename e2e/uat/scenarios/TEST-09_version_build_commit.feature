Feature: TEST-09 Version endpoint reports the build commit
  As an operator of the Task Notes app
  I want GET /api/version to report which commit the backend was built from
  So that I can tell exactly which build is running

  Background:
    Given the Task Notes backend is running on "http://localhost:8010"

  Scenario: The endpoint answers 200 with version and commit strings
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body has exactly the fields "version" and "commit"
    And both fields are strings

  Scenario: An unset BUILD_COMMIT reports the default "unknown"
    Given the backend was started with the environment variable "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: A short BUILD_COMMIT is reported unchanged
    Given the backend was started with "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"

  Scenario: A 40-character BUILD_COMMIT is reported as its first 12 characters (edge case)
    Given the backend was started with "BUILD_COMMIT" set to "0123456789abcdef0123456789abcdef01234567"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "0123456789ab"

  Scenario: The response body is defined by a Pydantic schema
    When a client opens "/openapi.json"
    Then the 200 response of "GET /api/version" references the "VersionResponse" schema
    And that schema declares the string properties "version" and "commit"

  Scenario: The version tests cover the set and unset commit paths
    Given the repository is checked out with backend dependencies installed
    When the test files "tests/unit/test_version_service_unit.py", "tests/unit/test_config_unit.py" and "tests/integration/test_version_integration.py" are run with pytest in "backend"
    Then the run passes: its summary line reports no failed or errored test
    And the command exits 0
