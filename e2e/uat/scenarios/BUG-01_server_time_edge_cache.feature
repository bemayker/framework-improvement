Feature: BUG-01 Server time is not cached by the edge
  As an operator of the Task Notes app
  I want every GET /api/time response to forbid caching
  So that a CDN in front of the API never serves a stale server time

  Background:
    Given the Task Notes backend is running and published on the host at "http://localhost:8010"

  Scenario: GET /api/time carries Cache-Control no-store (criterion 1)
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "timezone" is "UTC"
    And the response body field "now" ends with "+00:00"

  Scenario: A test asserts the header on the response (criterion 2)
    Given the backend test suite is available
    When I run the tests in "backend/tests/integration/test_server_time_integration.py"
    Then the run passes: no failed or errored test is reported and the command exits 0
    And the test "test_get_time_returns_no_store_cache_control" is among the tests run

  Scenario: Two requests a second apart return different values (criterion 3, deployed)
    Given the fix is deployed and the deployed host name is known
    When a client sends a GET request to "/api/time" on the deployed host
    And the client waits 1 second
    And the client sends a second GET request to "/api/time" on the deployed host
    Then the "now" values of the two responses differ
    And each response carries the header "Cache-Control" with value "no-store"

  Scenario: A non-GET method is rejected without a cache directive being required (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
