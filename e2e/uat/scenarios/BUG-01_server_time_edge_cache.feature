Feature: BUG-01 Server time is not served stale from the edge cache

  Background:
    Given the backend API is running at "http://localhost:8000"

  Scenario: Criterion 1, the time response carries Cache-Control no-store
    When I request GET "/api/time"
    Then the response status is 200
    And the response header "Cache-Control" is "no-store"
    And the response body has the keys "now" and "timezone"

  Scenario: Criterion 2, a test asserts the header on the response
    When I run the tests in "backend/tests/integration/test_server_time_integration.py" with "uv run --directory backend pytest -q tests/integration/test_server_time_integration.py"
    Then the run reports no failed or errored test
    And the command exits 0

  Scenario: Criterion 3, the deployed reproduction returns two different values
    Given the fix is deployed and the deployed API host is known
    When I run "curl -si https://<deployed-host>/api/time" twice, one second apart
    Then the "now" values of the two responses differ
    And each response carries the header "Cache-Control" with value "no-store"
    And no response carries a CDN cache-hit header

  Scenario: Edge case, a POST to the time endpoint is refused
    When I send POST to "/api/time"
    Then the response status is 405
