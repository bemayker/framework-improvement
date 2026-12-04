Feature: TEST-09 Version endpoint reports the build commit
  As a client of the Task Notes API
  I want GET /api/version to tell me which build I am talking to
  So that I can match a running backend to the commit it was built from

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with string version and commit fields
    Given the backend is running with no "BUILD_COMMIT" set
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body field "version" is a string
    And the response body field "commit" is a string

  Scenario: A 40-character BUILD_COMMIT is reported as its first 12 characters
    Given the backend is running with "BUILD_COMMIT" set to "9c18fc97c2f2a3e17f4c8fa5b289410ae748cd0d"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "9c18fc97c2f2"

  Scenario: A short BUILD_COMMIT is reported unchanged
    Given the backend is running with "BUILD_COMMIT" set to "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"

  Scenario: An unset BUILD_COMMIT is reported as unknown
    Given the backend is running with no "BUILD_COMMIT" set
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The commit value is not typed into the router
    Given the source file "backend/app/routers/version.py"
    When it is searched for the text "commit="
    Then the only match is the call "commit=get_build_commit()"
    And no quoted commit literal is assigned to "commit" in it

  Scenario: The response body is defined by the VersionResponse schema
    Given the backend is running
    When the OpenAPI document at "/openapi.json" is inspected for "GET /api/version"
    Then its 200 response references the "VersionResponse" schema
    And that schema lists "version" and "commit" as required string properties

  Scenario: The set and unset commit paths are covered by passing tests
    Given the test files "tests/unit/test_version_service_unit.py", "tests/unit/test_config_unit.py", "tests/unit/test_version_schema_unit.py" and "tests/integration/test_version_integration.py" in the backend
    When they are run with pytest through uv
    Then the run reports no failed or errored test and the command exits 0

  Scenario: A blank BUILD_COMMIT counts as unset (edge case)
    Given the backend is running with "BUILD_COMMIT" set to three spaces
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"
