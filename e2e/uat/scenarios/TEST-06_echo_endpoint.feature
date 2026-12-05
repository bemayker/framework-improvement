Feature: TEST-06 Echo endpoint
  As an API caller
  I want GET /api/echo?msg={text} to return the text I sent
  So that I can prove the API is reachable and query-string handling works end to end

  Background:
    Given the backend is running and reachable at "http://localhost:8010"

  Scenario: Criterion 1, echo returns the given message
    When I request "GET /api/echo?msg=hello"
    Then the response status is 200
    And the response body is {"echo": "hello"}

  Scenario: Criterion 1, an encoded message comes back decoded
    When I request "GET /api/echo?msg=hello%20world%21"
    Then the response status is 200
    And the response body is {"echo": "hello world!"}

  Scenario: Criterion 2, a missing msg is a validation error
    When I request "GET /api/echo" with no query string
    Then the response status is 422
    And the first entry of "detail" has type "missing" and loc ["query", "msg"]

  Scenario: Criterion 3, a msg over 200 characters is rejected
    When I request "GET /api/echo" with a msg of 201 characters
    Then the response status is 422
    And the first entry of "detail" has type "string_too_long" and loc ["query", "msg"]

  Scenario: Criterion 3 edge case, a msg of exactly 200 characters is accepted
    When I request "GET /api/echo" with a msg of exactly 200 characters
    Then the response status is 200
    And the "echo" value equals the 200 characters sent

  Scenario: Criterion 3, the bound is declared in the schema
    When I read "/openapi.json"
    Then the "msg" query parameter of "GET /api/echo" is required
    And its schema carries maxLength 200

  Scenario: Criterion 4, the response is defined by a Pydantic schema
    When I read "/openapi.json"
    Then the 200 response of "GET /api/echo" references "#/components/schemas/EchoResponse"
    And that component has one required string property "echo"

  Scenario: Tests covering the echo endpoint pass
    When I run the tests in "backend/tests/integration/test_echo_integration.py" and "backend/tests/unit/test_main_unit.py"
    Then the run reports no failed or errored test
    And the command exits 0
