Feature: BUG-01 Server time is not served stale from the edge cache
  As a client of the Task Notes API
  I want every GET /api/time response to carry a no-store cache directive
  So that a CDN in front of the API never serves a stale "now"

  Background:
    Given the Task Notes backend API is running and published on the host at "http://localhost:8010"

  Scenario: Criterion 1, the response carries Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "timezone" is "UTC"
    And the response body field "now" is an ISO 8601 timestamp ending in "Z"

  Scenario: Criterion 2, a test asserts the header on the response
    Given the backend test suite
    When the server time integration tests are run
    Then the test "test_get_server_time_sets_cache_control_no_store" passes
    And it asserts that the response header "cache-control" equals "no-store"

  @deployed @manual
  Scenario: Criterion 3, two requests a second apart return different values on the deployed environment
    Given the fix has been merged and deployed
    And the deployed host name is known
    When a client sends a GET request to "/api/time" on the deployed host
    And the client waits one second
    And the client sends a second GET request to "/api/time" on the deployed host
    Then both responses carry the header "Cache-Control" with value "no-store"
    And the "now" values of the two responses differ by roughly one second
    And any edge cache header such as "x-cache" does not read as a hit

  Scenario: Edge case, a POST to the endpoint is rejected
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
