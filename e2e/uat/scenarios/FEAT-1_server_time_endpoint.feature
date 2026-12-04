Feature: FEAT-1 Server time endpoint
  As a client of the API
  I want GET /api/time to report the server's current time
  So that I can detect clock skew against the API

  Background:
    Given the backend is running locally on http://localhost:8000
    And no database is required for this endpoint

  # Criterion 1
  Scenario: GET /api/time returns 200 with now and timezone
    When a client sends GET /api/time
    Then the status is 200
    And the content-type is application/json
    And the body has exactly the keys "now" and "timezone"
    And "timezone" equals "UTC"

  # Criterion 2
  Scenario: now is computed per request, in UTC, with an explicit offset
    When a client sends GET /api/time
    And the client waits one second
    And the client sends GET /api/time again
    Then both "now" values end in "+00:00"
    And neither "now" value ends in "Z"
    And the second "now" is at least one second later than the first
    And the hour of "now" matches the current UTC hour

  # Criterion 3
  Scenario: the response body is defined by a Pydantic schema
    When a reviewer opens http://localhost:8000/docs
    Then GET /api/time is listed under the "time" tag
    And its 200 response schema is named "ServerTimeResponse"
    And backend/app/schemas/server_time.py defines "class ServerTimeResponse(BaseModel)"
    And backend/app/routers/server_time.py returns a ServerTimeResponse, not a dict literal

  # Criterion 4
  Scenario: unit and integration tests cover shape, offset and freshness
    When the tests in backend/tests/unit/test_server_time_unit.py, backend/tests/integration/test_server_time_integration.py and backend/tests/unit/test_main_unit.py are run with "uv run --directory backend pytest -q"
    Then the run passes: the summary reports no failed or errored test and the command exits 0

  # Edge case
  Scenario: a non-GET method on /api/time is rejected
    When a client sends POST /api/time
    Then the status is 405
