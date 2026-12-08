Feature: BUG-01 Server time is not cached by the edge

  Background:
    Given the backend API is running

  Scenario: Criterion 1 - GET /api/time carries Cache-Control no-store
    When a client requests GET /api/time
    Then the response status is 200
    And the response has header "Cache-Control" with value "no-store"
    And the body has a "now" ending in "+00:00" and "timezone" equal to "UTC"

  Scenario: Criterion 2 - a test asserts the header
    When the tests in backend/tests/integration/test_server_time_integration.py are run
    Then the summary line reports no failed or errored test
    And the command exits 0

  Scenario: Criterion 3 - two requests a second apart return different values
    Given the fix is deployed and the deployed host name is known
    When GET /api/time is requested twice, one second apart
    Then the two "now" values differ
    And the response headers include "cache-control: no-store"
    And no CDN cache-hit header is present

  Scenario: Edge case - POST to /api/time is rejected
    When a client sends POST /api/time
    Then the response status is 405
