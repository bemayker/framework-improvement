Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to. There is no UI:
  every scenario is verified against the HTTP response or a test run.

  Background:
    Given the backend is started from the repository root with
      "uv run --directory backend uvicorn app.main:app --port 8011"

  Scenario: Criterion 1, the endpoint returns 200 with version and commit strings
    Given BUILD_COMMIT is not set in the server environment
    When a client requests GET http://127.0.0.1:8011/api/version
    Then the response status is 200
    And the content type is application/json
    And the body has a string field "version"
    And the body has a string field "commit"

  Scenario: Criterion 2, commit comes from BUILD_COMMIT and defaults to unknown
    Given BUILD_COMMIT is not set in the server environment
    When a client requests GET http://127.0.0.1:8011/api/version
    Then the field "commit" equals "unknown"

  Scenario: Criterion 2, a short BUILD_COMMIT is returned unchanged
    Given BUILD_COMMIT is set to "abc123" in the server environment
    When a client requests GET http://127.0.0.1:8011/api/version
    Then the field "commit" equals "abc123"

  Scenario: Criterion 2 edge case, a 40-character BUILD_COMMIT is truncated to 12 characters
    Given BUILD_COMMIT is set to "3f9c2a1b7d4e8f60a1b2c3d4e5f60718293a4b5c" in the server environment
    When a client requests GET http://127.0.0.1:8011/api/version
    Then the field "commit" equals "3f9c2a1b7d4e"

  Scenario: Criterion 2 edge case, a blank BUILD_COMMIT is treated as unset
    Given BUILD_COMMIT is set to an empty string in the server environment
    When a client requests GET http://127.0.0.1:8011/api/version
    Then the field "commit" equals "unknown"

  Scenario: Criterion 3, the response body is defined by a Pydantic schema
    Given the server is running
    When a client requests GET http://127.0.0.1:8011/openapi.json
    Then the VersionResponse schema declares "version" and "commit" as required strings
    And backend/app/schemas/version.py declares class VersionResponse with version and commit fields

  Scenario: Criterion 4, the set and unset commit paths are covered by tests
    When the tests in backend/tests/unit/test_version_service_unit.py,
      backend/tests/unit/test_config_unit.py,
      backend/tests/unit/test_version_schema_unit.py and
      backend/tests/integration/test_version_integration.py are run with pytest
    Then the summary line reports no failed or errored test
    And the command exits 0
