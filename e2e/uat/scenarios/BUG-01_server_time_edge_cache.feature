Feature: BUG-01 Server time is not stored by the edge cache
  As an operator of the Task Notes app
  I want GET /api/time to forbid caching in every response
  So that the CDN in front of the deployed API never serves a stale server time

  Background:
    Given the Task Notes backend is running and published at "http://localhost:8010"

  Scenario: Criterion 1 - GET /api/time responses carry Cache-Control no-store
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body field "now" is an ISO 8601 timestamp with the "+00:00" offset
    And the response body field "timezone" is "UTC"

  Scenario: Criterion 2 - A test asserts the header on the response
    When the server-time tests in "backend/tests/integration/test_server_time_integration.py", "backend/tests/unit/test_server_time_service_unit.py" and "backend/tests/unit/test_main_unit.py" are run with pytest
    Then the run reports no failed or errored test
    And the command exits 0
    And the test "test_get_time_sets_cache_control_no_store" is among the tests that ran

  Scenario: Criterion 3 - Two requests a second apart return different values on the deployed environment
    Given the change is deployed behind the edge cache
    When a client sends a GET request to "/api/time" on the deployed host
    And the client waits one second
    And the client sends a second GET request to "/api/time" on the deployed host
    Then the "now" value of the second response is later than the "now" value of the first
    And neither response is reported as a cache hit

  Scenario: Edge case - POST /api/time is rejected
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
