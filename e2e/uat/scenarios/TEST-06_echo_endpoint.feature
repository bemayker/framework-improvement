Feature: TEST-06 Echo endpoint
  As a caller of the Task Notes API
  I want GET /api/echo?msg={text} to return the text I gave it
  So that I can prove the API is reachable and that query-string handling works end to end

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: A msg is echoed back with status 200
    When a client sends a GET request to "/api/echo?msg=hello"
    Then the response status code is 200
    And the response body is {"echo": "hello"}

  Scenario: A missing msg is rejected with the standard 422
    When a client sends a GET request to "/api/echo" with no query string
    Then the response status code is 422, never 500 and never an empty 200
    And the first entry of the response body field "detail" has type "missing"
    And that entry has loc ["query", "msg"]

  Scenario: A msg longer than 200 characters is rejected with 422
    When a client sends a GET request to "/api/echo" with a "msg" of 201 characters
    Then the response status code is 422
    And the first entry of the response body field "detail" has type "string_too_long"
    And that entry has ctx max_length 200
    And the length bound is declared as Query(max_length=ECHO_MSG_MAX_LENGTH) in the router, with no length check in the handler

  Scenario: A msg of exactly 200 characters is accepted (edge case)
    When a client sends a GET request to "/api/echo" with a "msg" of exactly 200 characters
    Then the response status code is 200
    And the response body field "echo" is the same 200 characters that were sent

  Scenario: The response body is defined by the EchoResponse Pydantic schema
    When a client fetches "/openapi.json"
    Then the 200 response of GET "/api/echo" references the "EchoResponse" schema
    And the "EchoResponse" schema has one string property "echo"
    And the "msg" query parameter is required with maxLength 200
    And the test files "backend/tests/unit/test_echo_unit.py", "backend/tests/unit/test_main_unit.py" and "backend/tests/integration/test_echo_integration.py" run to a pass: the summary reports no failed or errored test and the command exits 0
