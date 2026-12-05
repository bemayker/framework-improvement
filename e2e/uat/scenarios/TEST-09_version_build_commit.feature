Feature: TEST-09 Version endpoint reports the build commit
  As an operator of the Task Notes app
  I want GET /api/version to report which commit the backend was built from
  So that I can tell which build is running

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The endpoint answers 200 with version and commit
    Given the backend is running
    When a client sends a GET request to "/api/version"
    Then the response status code is 200
    And the response body has the string field "version"
    And the response body has the string field "commit"

  Scenario: A build with a 40-character BUILD_COMMIT reports its first 12 characters
    Given the backend image was built with BUILD_COMMIT "4c9353034c00befc2248253cd0a797b6b10e7dbb"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "4c9353034c00"

  Scenario: A build without BUILD_COMMIT reports unknown
    Given the backend image was built with BUILD_COMMIT not set
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: A build with a short BUILD_COMMIT reports it unchanged
    Given the backend image was built with BUILD_COMMIT "abc1234"
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "abc1234"

  Scenario: A blank BUILD_COMMIT counts as unset (edge case)
    Given the backend image was built with BUILD_COMMIT set to three spaces
    When a client sends a GET request to "/api/version"
    Then the response body field "commit" is "unknown"

  Scenario: The response shape is defined by the VersionResponse schema
    Given the backend is running
    When a client opens "/openapi.json"
    Then the "VersionResponse" schema declares the required string properties "version" and "commit"

  Scenario: The version unit and integration tests pass
    Given the repository checkout
    When the tests in "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_config_unit.py" and "backend/tests/integration/test_version_integration.py" are run
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
