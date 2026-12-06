Feature: FEAT-1 Server time endpoint
  GET /api/time reports the server's current UTC time so a client can detect
  clock skew against the API. There is no UI, so each scenario is observed with
  an HTTP client.

  Background:
    Given the stack is running with "docker compose up" from the repository root
    And the backend answers on "http://localhost:8010"

  Scenario: The endpoint returns 200 with now and timezone
    When a client sends GET /api/time
    Then the status is 200
    And the body has exactly the keys "now" and "timezone"
    And "timezone" equals "UTC"

  Scenario: now is computed per request and carries an explicit UTC offset
    When a client sends GET /api/time
    And the client waits about one second
    And the client sends GET /api/time again
    Then the two "now" values differ and the second is later than the first
    And both "now" values end with "+00:00"
    And neither "now" value ends with "Z"

  Scenario: The response body is defined by a Pydantic schema
    When a client opens the OpenAPI document at /docs
    Then the 200 response of GET /api/time references the "ServerTimeResponse" schema
    And the schema lives in "backend/app/schemas/server_time.py"

  Scenario: The server time unit and integration tests pass
    When the tests "backend/tests/unit/test_server_time_unit.py", "backend/tests/integration/test_server_time_integration.py" and "backend/tests/unit/test_main_unit.py" are run with "uv run --directory backend pytest -q"
    Then the run passes with no failed or errored test and exits 0

  Scenario: A non-GET method is rejected
    When a client sends POST /api/time
    Then the status is 405
