Feature: FEAT-1 Server time endpoint
  GET /api/time reports the server's current time in UTC so a client can detect clock skew.

  Background:
    Given the backend runs from docker-compose.yml on host port 8010

  Scenario: Criterion 1 - GET /api/time returns 200 with now and timezone
    When a client sends GET "/api/time"
    Then the status is 200
    And the content-type is "application/json"
    And the body has exactly the keys "now" and "timezone"
    And "timezone" is "UTC"

  Scenario: Criterion 2 - now is computed per request, in UTC with an explicit offset
    When a client sends GET "/api/time"
    And the client waits one second
    And the client sends GET "/api/time" again
    Then the two "now" values differ
    And the second "now" is about one second later than the first
    And both "now" values end in "+00:00"
    And neither "now" value ends in "Z"

  Scenario: Criterion 3 - the body is defined by a Pydantic schema
    When a client fetches "/openapi.json"
    Then the GET "/api/time" 200 response references the schema "ServerTimeResponse"

  Scenario: Criterion 4 - the FEAT-1 unit and integration tests pass
    Given the repository is checked out and backend dependencies are synced
    When the files "backend/tests/unit/test_server_time_unit.py", "backend/tests/integration/test_server_time_integration.py" and "backend/tests/unit/test_main_unit.py" are run with pytest
    Then the run passes with no failed or errored test
    And the command exits 0

  Scenario: Edge case - a non-GET method on /api/time is rejected
    When a client sends POST "/api/time"
    Then the status is 405
