Feature: BUG-01 Server time is not stored by the edge cache
  As an operator of the Task Notes app
  I want GET /api/time to forbid caching
  So that a CDN in front of the API never serves a stale "now"

  Background:
    Given the Task Notes backend is running
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The response carries Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "timezone" is "UTC"
    And the response body field "now" ends with "+00:00"

  Scenario: A test asserts the header on the response
    Given the server-time tests in "backend/tests/integration/test_server_time_integration.py", "backend/tests/unit/test_server_time_service_unit.py" and "backend/tests/unit/test_main_unit.py"
    When I run those test files with pytest
    Then the run reports no failed or errored test
    And the command exits 0

  Scenario: Two requests return different now values locally
    When a client sends a GET request to "/api/time"
    And a client waits one second and sends a second GET request to "/api/time"
    Then the two "now" values differ

  Scenario: The deployed reproduction returns two different values
    Given the merged build is deployed and the deployed host name is known
    When a client sends a GET request to "https://<deployed-host>/api/time"
    And waits one second and sends a second GET request to the same URL
    Then both responses carry the header "Cache-Control: no-store"
    And the two "now" values differ
    And no response carries a cache-hit marker such as "x-cache: HIT"

  Scenario: Other methods on the route are rejected (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
