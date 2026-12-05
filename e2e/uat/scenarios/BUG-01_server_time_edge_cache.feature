Feature: BUG-01 Server time is not served stale by an edge cache
  As a client of the Task Notes API
  I want GET /api/time to be marked uncacheable
  So that an edge cache in front of the API never returns one stale "now" to every client

  Background:
    Given the Task Notes backend is running and reachable at "http://localhost:8000"

  Scenario: GET /api/time carries Cache-Control no-store (criterion 1)
    When a client sends a GET request to "/api/time"
    Then the response status code is 200
    And the response header "Cache-Control" is "no-store"
    And the response body has exactly the keys "now" and "timezone"
    And the response body field "timezone" is "UTC"

  Scenario: A test asserts the header (criterion 2)
    Given a checkout of the feature branch with uv installed
    When the tests in "backend/tests/integration/test_server_time_integration.py" are run with "uv run --directory backend pytest -q tests/integration/test_server_time_integration.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
    And the test "test_get_time_returns_cache_control_no_store" asserts that the "Cache-Control" response header equals "no-store"

  Scenario: The deployed reproduction returns two different values (criterion 3)
    Given the merged build is deployed behind its edge cache
    When a client sends a GET request to "/api/time" on the deployed host
    And the client waits one second
    And the client sends a second GET request to "/api/time" on the deployed host
    Then both responses have status code 200
    And the "now" value of the second response differs from the first
    And no cache indicator header ("age", "x-cache", "cf-cache-status") reports a cache hit

  Scenario: A HEAD request does not exercise the fix (edge case)
    Given the Task Notes backend is running
    When a client sends a POST request to "/api/time"
    Then the response status code is 405
    And the endpoint is verified with GET only, never HEAD
