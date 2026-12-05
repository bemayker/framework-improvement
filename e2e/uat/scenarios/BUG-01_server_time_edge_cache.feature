Feature: BUG-01 Server time is not served stale from the edge cache
  As an operator of the Task Notes app
  I want every GET /api/time response to forbid storing
  So that a CDN in front of the API never serves a cached "now"

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: The time response carries Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "timezone" is "UTC"
    And the response body field "now" is an ISO 8601 time ending in "+00:00"

  Scenario: A test asserts the header on the response
    When I run the tests in "backend/tests/integration/test_server_time_integration.py"
    Then the run passes with no failed or errored test and the command exits 0
    And the test "test_get_time_sets_cache_control_no_store" asserts the "cache-control" header equals "no-store"

  Scenario: Two requests a second apart return different now values after deploy
    Given the fix is deployed behind the CDN at "https://{deployed-host}"
    When a client sends a GET request to "/api/time"
    And the client waits 1 second
    And the client sends a second GET request to "/api/time"
    Then the two response body "now" values differ
    And the second "now" is later than the first

  Scenario: A POST to the time endpoint is rejected (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
