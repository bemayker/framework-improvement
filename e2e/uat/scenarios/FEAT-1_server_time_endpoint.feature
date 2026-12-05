Feature: FEAT-1 Server time endpoint
  GET /api/time reports the server's current UTC time so a client can detect clock skew.

  Background:
    Given the backend is running at http://localhost:8000

  Scenario: Criterion 1, GET /api/time returns 200 with now and timezone
    When a client sends GET /api/time
    Then the status is 200
    And the content-type is application/json
    And the body has exactly the keys "now" and "timezone"
    And "timezone" equals "UTC"

  Scenario: Criterion 2, now is computed per request in UTC with an explicit offset
    When a client sends GET /api/time and notes "now"
    And the client waits one second and sends GET /api/time again
    Then both "now" values end in "+00:00" and not in "Z"
    And the second "now" is at least one second later than the first

  Scenario: Criterion 3, the response body is defined by a Pydantic schema
    Given the backend source on this branch
    When a reviewer opens backend/app/routers/server_time.py
    Then the handler declares response_model=ServerTimeResponse
    And it returns ServerTimeResponse imported from backend/app/schemas/server_time.py
    And the body is not a dict literal

  Scenario: Criterion 4, unit and integration tests cover shape, offset and freshness
    When the tests in backend/tests/unit/test_server_time_unit.py and backend/tests/unit/test_main_unit.py run
    And the tests in backend/tests/integration/test_server_time_integration.py run
    Then each run reports no failed or errored test and exits 0

  Scenario: Edge case, POST /api/time is rejected
    When a client sends POST /api/time
    Then the status is 405
