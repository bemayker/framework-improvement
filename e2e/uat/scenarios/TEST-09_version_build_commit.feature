Feature: TEST-09 Version endpoint reports the build commit

  Background:
    Given the backend is running at http://localhost:8010

  Scenario: Version endpoint returns version and commit
    When a client requests GET /api/version
    Then the status is 200
    And the body has exactly the string fields "version" and "commit"

  Scenario: Commit defaults to unknown when no build commit was declared
    Given the backend was built without BUILD_COMMIT
    When a client requests GET /api/version
    Then "commit" is "unknown"

  Scenario: Response is described by the VersionResponse schema
    When a client opens /docs
    Then the VersionResponse schema lists "version" and "commit" as required strings

  Scenario: Set and unset commit paths are covered by tests
    When the tests in backend/tests/unit/test_version_service_unit.py, backend/tests/unit/test_config_unit.py and backend/tests/integration/test_version_integration.py are run
    Then the run passes: no failed or errored test and the command exits 0

  Scenario: A long build commit is shortened to 12 characters
    Given the backend was built with BUILD_COMMIT "3f2a9c1d4e5b6a7c8d9e0f1a2b3c4d5e6f7a8b9c"
    When a client requests GET /api/version
    Then "commit" is "3f2a9c1d4e5b"

  Scenario: A blank build commit counts as unset
    Given the backend was built with BUILD_COMMIT "   "
    When a client requests GET /api/version
    Then "commit" is "unknown"
