Feature: BUG-01 Server time is not served stale from the edge cache
  As an API consumer
  I want GET /api/time to be marked uncacheable
  So that a CDN in front of the API never serves an old "now"

  Background:
    Given the Task Notes backend is running
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: Criterion 1 - the response carries Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "now" is an ISO 8601 time with an explicit UTC offset
    And the response body field "timezone" is "UTC"

  Scenario: Criterion 2 - a test asserts the header on the response
    When the tests in "backend/tests/integration/test_server_time_integration.py" and "backend/tests/unit/test_server_time_service_unit.py" are run
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test "test_get_time_sets_cache_control_no_store" asserts the "cache-control" header equals "no-store"

  Scenario: Criterion 3 - two deployed requests a second apart return different times
    Given the fix is merged and deployed behind the CDN
    When a client sends a GET request to "/api/time" on the deployed host
    And the client waits one second
    And the client sends a second GET request to "/api/time" on the deployed host
    Then both responses carry the header "Cache-Control" with value "no-store"
    And the two "now" values differ
    And no response reports a cache HIT

  Scenario: A POST to the time endpoint is rejected (edge case)
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
