Feature: BUG-01 Server time is not served stale from the edge cache
  As an operator of the Task Notes app
  I want every GET /api/time response to forbid caching
  So that a CDN in front of the API never serves a stale time

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: GET /api/time carries Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "now" is an ISO 8601 timestamp with an explicit UTC offset
    And the response body field "timezone" is "UTC"

  Scenario: A test asserts the header on the response
    Given the backend test suite
    When the server time integration tests are run
    Then "test_get_server_time_sets_cache_control_no_store" passes
    And the test asserts the "Cache-Control" header equals "no-store" on a GET /api/time response

  Scenario: Two deployed requests a second apart return different times
    Given the fix is deployed and the deployed API host is known
    When a client sends a GET request to "/api/time" on the deployed host
    And waits at least one second
    And sends a second GET request to "/api/time" on the deployed host
    Then both responses carry the header "Cache-Control" with value "no-store"
    And the "now" value of the second response is later than that of the first
    And neither response was served stale from the edge cache

  Scenario: The header is present on every request, not only the first (edge case)
    Given the backend is running
    When a client sends two consecutive GET requests to "/api/time"
    Then both responses carry the header "Cache-Control" with value "no-store"

  Scenario: Other methods are not served (edge case)
    Given the backend is running
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
