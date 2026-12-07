Feature: TEST-09 Version endpoint reports the build commit
  As an operator of the Task Notes app
  I want GET /api/version to report which commit the running backend was built from
  So that I can tell which build is deployed

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with version and commit strings
    Given the backend is running
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body field "version" is a string
    And the response body field "commit" is a string

  Scenario: The commit is the first 12 characters of BUILD_COMMIT
    Given the backend was started with "BUILD_COMMIT" set to "9e3cd03293f41987350d1d391729430cb501d4aa"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "9e3cd03293f4"

  Scenario: A short BUILD_COMMIT is reported unchanged
    Given the backend was started with "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"

  Scenario: Without BUILD_COMMIT the commit is "unknown"
    Given the backend was started with "BUILD_COMMIT" unset
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The commit is never a literal in the router (edge case)
    Given the source file "backend/app/routers/version.py"
    Then it contains no commit literal
    And the commit is obtained from "get_build_commit()"
    And "BUILD_COMMIT" is read only in "backend/app/core/config.py"

  Scenario: The response body is declared by a Pydantic schema
    Given the backend is running
    When a client requests "/openapi.json"
    Then the 200 response of "GET /api/version" references the schema "VersionResponse"
    And "VersionResponse" has the required string properties "version" and "commit"
    And "VersionResponse" is declared in "backend/app/schemas/version.py"

  Scenario: The set and unset commit paths are covered by tests
    Given the test files "backend/tests/unit/test_config_unit.py", "backend/tests/unit/test_version_service_unit.py" and "backend/tests/integration/test_version_integration.py"
    When those test files are run with pytest
    Then the run passes, with no failed or errored test and exit code 0
    And the tests "test_get_version_reports_build_commit_when_set" and "test_get_version_reports_unknown_commit_when_unset" are present
