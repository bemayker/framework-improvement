Feature: TEST-07 Uptime endpoint
  As an operator
  I want GET /api/uptime to report how long the application has been running
  So that I can tell a restart from a long-lived process without reading container logs

  Background:
    Given the stack is running with "docker compose up -d --build"
    And the backend answers on "http://localhost:8010"

  # Criterion 1
  Scenario: Uptime endpoint returns 200 with uptime_seconds and started_at
    When I send GET "http://localhost:8010/api/uptime"
    Then the response status is 200
    And the response content type is "application/json"
    And the body is a JSON object with exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a number
    And "started_at" is a string

  Scenario: Non-GET methods are rejected
    When I send POST "http://localhost:8010/api/uptime"
    Then the response status is 405

  # Criterion 2
  Scenario: uptime_seconds is non-negative and increases between two calls a second apart
    When I send GET "http://localhost:8010/api/uptime" and note "uptime_seconds" as the first value
    And I wait about one second
    And I send GET "http://localhost:8010/api/uptime" and note "uptime_seconds" as the second value
    Then both values are greater than or equal to 0
    And the second value is larger than the first value

  Scenario: The service and integration tests for the timing behaviour pass
    When I run "uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  # Criterion 3
  Scenario: started_at is captured once and does not change between requests
    When I send GET "http://localhost:8010/api/uptime" twice, a few seconds apart
    Then "started_at" is character-for-character identical in both responses
    And "uptime_seconds" differs between the two responses

  Scenario: started_at is serialised in UTC with an explicit offset
    When I send GET "http://localhost:8010/api/uptime"
    Then "started_at" is an ISO 8601 timestamp ending in "+00:00"
    And "started_at" is within a second or two of the current UTC time minus "uptime_seconds"

  # Criterion 4
  Scenario: The response body is defined by the UptimeResponse schema
    When I open "http://localhost:8010/docs" and expand "GET /api/uptime"
    Then the 200 response schema is "UptimeResponse"
    And it lists "uptime_seconds" as a number and "started_at" as a string with format date-time

  Scenario: The schema tests pass
    When I run "uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0

  # Edge case
  Scenario: A restart resets started_at and uptime_seconds
    Given I have noted "started_at" from GET "http://localhost:8010/api/uptime"
    When I run "docker compose restart backend"
    And I wait until GET "http://localhost:8010/api/uptime" answers again
    Then "started_at" is later than the noted value
    And "uptime_seconds" is small, a few seconds
