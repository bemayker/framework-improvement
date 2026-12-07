Feature: TEST-07 Uptime endpoint
  As an operator of the Task Notes app
  I want GET /api/uptime to report how long the backend process has been running
  So that I can tell a restart from a long-lived process without reading container logs

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"
    And the backend is running

  Scenario: Criterion 1, the endpoint answers 200 with uptime_seconds and started_at
    When a client sends a GET request to "/api/uptime"
    Then the response status code is 200
    And the response content type is "application/json"
    And the response body has exactly the keys "uptime_seconds" and "started_at"
    And "uptime_seconds" is a JSON number
    And "started_at" is a JSON string

  Scenario: Criterion 2, uptime_seconds is non-negative and increases between two calls a second apart
    When a client sends a GET request to "/api/uptime" and notes "uptime_seconds"
    And the client waits one second
    And the client sends a GET request to "/api/uptime" again
    Then both "uptime_seconds" values are 0 or greater
    And the second "uptime_seconds" is greater than the first

  Scenario: Criterion 3, started_at is captured once and serialised in UTC with an explicit offset
    When a client sends a GET request to "/api/uptime" and notes "started_at"
    And the client waits five seconds
    And the client sends a GET request to "/api/uptime" again
    Then both "started_at" values are the same string
    And that string ends in "+00:00"
    And "uptime_seconds" has grown by about five seconds

  Scenario: Criterion 3, a backend restart is visible as a new started_at
    Given a client has noted "started_at" from "/api/uptime"
    When the "backend" service is restarted and is running again
    And a client sends a GET request to "/api/uptime"
    Then "started_at" is later than the noted value and still ends in "+00:00"
    And "uptime_seconds" is a few seconds

  Scenario: Criterion 4, the response body is defined by the UptimeResponse schema
    When a client reads "/openapi.json"
    Then the 200 response of "GET /api/uptime" references the "UptimeResponse" schema
    And the "UptimeResponse" schema lists "uptime_seconds" as a number and "started_at" as a date-time string
    And the schema is defined in "backend/app/schemas/uptime.py"

  Scenario: A non-GET method is refused with 405 (edge case)
    When a client sends a POST request to "/api/uptime"
    Then the response status code is 405
    And the response carries no "uptime_seconds" or "started_at" field
