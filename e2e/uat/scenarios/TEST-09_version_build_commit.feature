Feature: TEST-09 Version endpoint reports the build commit
  A client can ask the API which build it is talking to. There is no UI:
  every step is an HTTP call against the backend container.

  Background:
    Given the backend and database are running through "docker compose up -d --build backend db"
    And the backend is reachable at "http://localhost:8010"

  Scenario: Version endpoint returns version and commit (criterion 1)
    When a client requests GET "/api/version"
    Then the status is 200
    And the content type is "application/json"
    And the body has exactly two keys, "version" and "commit", both strings

  Scenario: Commit defaults to unknown when BUILD_COMMIT is not set (criterion 2)
    Given the backend was built without BUILD_COMMIT
    When a client requests GET "/api/version"
    Then "commit" is "unknown"

  Scenario: Commit comes from BUILD_COMMIT when it is set (criterion 2)
    Given the backend was built with BUILD_COMMIT "abc123"
    When a client requests GET "/api/version"
    Then "commit" is "abc123"
    And "backend/app/routers/version.py" calls get_build_commit() and holds no commit string literal

  Scenario: The response body is a Pydantic schema (criterion 3)
    When a client requests GET "/openapi.json"
    Then "components.schemas.VersionResponse" lists "version" and "commit" as required strings
    And "backend/app/schemas/version.py" declares class VersionResponse with version and commit

  Scenario: Set and unset paths are covered by tests (criterion 4)
    When the tests in "backend/tests/unit/test_version_service_unit.py", "backend/tests/unit/test_config_unit.py" and "backend/tests/integration/test_version_integration.py" run
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the collected tests include "test_get_build_commit_returns_env_value_when_set" and "test_get_build_commit_returns_unknown_when_unset"
    And the collected tests include "test_get_version_reports_build_commit_from_environment" and "test_get_version_reports_unknown_commit_when_build_commit_unset"

  Scenario: A full sha is cut to its first 12 characters (criterion 5)
    Given the backend was built with BUILD_COMMIT "6a8a8182c0ffee1234567890abcdef1234567890"
    When a client requests GET "/api/version"
    Then "commit" is "6a8a8182c0ff"

  Scenario: A blank BUILD_COMMIT counts as unset (edge case)
    Given the backend was built with BUILD_COMMIT "   "
    When a client requests GET "/api/version"
    Then "commit" is "unknown"
