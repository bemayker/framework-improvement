Feature: TEST-07 Uptime endpoint

  Background:
    Given the backend is running at "http://localhost:8010"

  Scenario: GET /api/uptime returns 200 with uptime_seconds and started_at
    When I send GET "/api/uptime"
    Then the response status is 200
    And the response content type is "application/json"
    And the body has exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a JSON number
    And "started_at" is a JSON string

  Scenario: uptime_seconds is non-negative and increases between calls
    When I send GET "/api/uptime" and note "uptime_seconds"
    And I wait 2 seconds
    And I send GET "/api/uptime" and note "uptime_seconds" again
    Then both noted values are at least 0
    And the second value is larger than the first

  Scenario: started_at is fixed at startup and expressed in UTC with an offset
    When I send GET "/api/uptime" twice, a few seconds apart
    Then "started_at" is identical in both responses
    And "started_at" ends in "Z"
    And "started_at" parses as a timezone-aware ISO 8601 datetime

  Scenario: Restarting the backend resets the start time
    Given I have noted "started_at" and "uptime_seconds" from GET "/api/uptime"
    When the backend is restarted and answers again
    And I send GET "/api/uptime"
    Then "started_at" is later than the noted value
    And "uptime_seconds" is smaller than the noted value

  Scenario: The response body is defined by the UptimeResponse schema
    When I open "/openapi.json"
    Then the 200 response of GET "/api/uptime" references the "UptimeResponse" schema
    And "UptimeResponse" has the properties "uptime_seconds" and "started_at"

  Scenario: POST /api/uptime is rejected with 405
    When I send POST "/api/uptime"
    Then the response status is 405

  Scenario: The backend tests for the endpoint pass
    When I run "uv run --directory backend pytest -q tests/unit/test_uptime_service_unit.py tests/integration/test_uptime_integration.py"
    Then the summary reports no failed or errored test
    And the command exits 0
