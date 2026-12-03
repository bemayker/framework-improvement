Feature: TEST-07 Uptime endpoint
  An operator can tell a restart from a long-lived process by calling
  GET /api/uptime on the backend (http://localhost:8010). This feature has no UI,
  so every scenario is driven with HTTP requests and has no data-testid.

  Background:
    Given the stack is running with "docker compose up -d"
    And "GET http://localhost:8010/api/version" answers

  Scenario: Criterion 1, the endpoint returns 200 with uptime_seconds and started_at
    When a client sends GET "/api/uptime"
    Then the status is 200
    And the content type is "application/json"
    And the body is one JSON object with exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a JSON number
    And "started_at" is a JSON string

  Scenario: Criterion 2, uptime_seconds is non-negative and increases a second later
    When a client sends GET "/api/uptime" and notes "uptime_seconds"
    And the client waits one second
    And the client sends GET "/api/uptime" again and notes the new "uptime_seconds"
    Then both values are at least 0
    And the second value is greater than the first

  Scenario: Criterion 3, started_at is captured once and is UTC with an explicit offset
    When a client sends GET "/api/uptime" twice, a few seconds apart
    Then "started_at" is character-for-character identical in both responses
    And "started_at" ends in "+00:00"

  Scenario: Criterion 4, the response body is defined by a Pydantic schema
    When a reviewer opens "backend/app/schemas/uptime.py"
    Then "UptimeResponse" defines the fields "uptime_seconds" and "started_at"
    And the "GET /uptime" route in "backend/app/routers/uptime.py" declares "response_model=UptimeResponse"
    And running "uv run --directory backend pytest -q tests/unit/test_uptime_schema_unit.py" passes with exit code 0

  Scenario: Edge case, a backend restart moves started_at and resets uptime_seconds
    Given a client has noted "started_at" from GET "/api/uptime"
    When the operator runs "docker compose restart backend"
    And "GET http://localhost:8010/api/version" answers again
    And a client sends GET "/api/uptime"
    Then "started_at" is later than the noted value
    And "uptime_seconds" is a few seconds

  Scenario: Edge case, a method other than GET is not allowed
    When a client sends POST "/api/uptime"
    Then the status is 405
