Feature: TEST-07 Uptime endpoint
  As an operator
  I want GET /api/uptime to report how long the backend process has been running
  So that I can tell a restart from a long-lived process without reading container logs

  Background:
    Given the backend is running on http://localhost:8010
    And the backend has finished starting

  Scenario: Criterion 1, the endpoint returns 200 with both fields
    When I request GET /api/uptime
    Then the response status is 200
    And the content-type header is application/json
    And the body has exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a number
    And "started_at" is an ISO 8601 string

  Scenario: Criterion 2, uptime_seconds is non-negative and increases
    When I request GET /api/uptime
    And I wait one second
    And I request GET /api/uptime again
    Then both "uptime_seconds" values are 0 or greater
    And the second "uptime_seconds" is greater than the first

  Scenario: Criterion 3, started_at is fixed per process and UTC with an explicit offset
    When I request GET /api/uptime
    And I request GET /api/uptime again
    Then "started_at" is identical in both responses
    And "started_at" ends in "Z" or "+00:00"

  Scenario: Criterion 3, a backend restart changes started_at and resets uptime_seconds
    Given I have noted "started_at" from GET /api/uptime
    When I restart the backend and wait until it is running
    And I request GET /api/uptime
    Then "started_at" is later than the noted value
    And "uptime_seconds" is only a few seconds

  Scenario: Criterion 4, the response is defined by the UptimeResponse schema
    When I request GET /openapi.json
    Then the GET 200 response of "/api/uptime" references "#/components/schemas/UptimeResponse"
    And backend/app/schemas/uptime.py defines the class UptimeResponse

  Scenario: Criterion 4, the backend tests for the feature pass
    When I run the unit and integration tests for the uptime endpoint
      """
      uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py tests/unit/test_main_unit.py
      """
    Then the summary line reports no failed or errored test
    And the command exits 0

  Scenario: Edge case, POST to the endpoint answers 405
    When I request POST /api/uptime
    Then the response status is 405
