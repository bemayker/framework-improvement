Feature: TEST-06 Echo endpoint
  As an API caller
  I want GET /api/echo to return the text I send
  So that I can prove the API is reachable and query-string handling works end to end

  Background:
    Given the backend is running and reachable at its base URL

  # Criterion 1
  Scenario: A msg is echoed back with status 200
    When I send a GET request to "/api/echo?msg=hello"
    Then the response status is 200
    And the response body is {"echo": "hello"}

  # Criterion 2
  Scenario: A request without msg is rejected with status 422
    When I send a GET request to "/api/echo" with no query string
    Then the response status is 422
    And the response body has a "detail" list
    And a "detail" entry has type "missing" and location "query", "msg"

  # Criterion 3
  Scenario: A msg of 201 characters is rejected with status 422
    When I send a GET request to "/api/echo" with a "msg" of 201 characters
    Then the response status is 422
    And a "detail" entry has type "string_too_long" and location "query", "msg"
    And that entry carries a context with max_length 200

  # Criterion 3, edge case: the boundary itself
  Scenario: A msg of exactly 200 characters is accepted
    When I send a GET request to "/api/echo" with a "msg" of exactly 200 characters
    Then the response status is 200
    And the "echo" value in the response body equals the 200 characters sent

  # Criterion 4
  Scenario: The 200 response is described by the EchoResponse schema
    When I send a GET request to "/openapi.json"
    Then the response status is 200
    And the 200 response of "GET /api/echo" references the "EchoResponse" schema

  # Criterion 4, backed by the automated suite
  Scenario: The automated echo tests pass
    When I run the tests in "backend/tests/unit/test_echo_unit.py", "backend/tests/integration/test_echo_integration.py" and "backend/tests/unit/test_main_unit.py"
    Then the run passes: its summary line reports no failed or errored test and the command exits 0
