Feature: TEST-06 Echo endpoint
  As a caller of the Task Notes API
  I want GET /api/echo?msg={text} to return the text I gave it
  So that I can prove the API is reachable and that query-string handling works end to end

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: A msg query parameter is echoed back with status 200
    When a client sends a GET request to "/api/echo?msg=hello"
    Then the response status code is 200
    And the response body is {"echo": "hello"}

  Scenario: A URL-encoded msg is decoded before it is echoed
    When a client sends a GET request to "/api/echo?msg=hello%20world"
    Then the response status code is 200
    And the response body field "echo" is "hello world"

  Scenario: A missing msg is rejected with the standard validation response
    When a client sends a GET request to "/api/echo" with no query string
    Then the response status code is 422
    And the response body "detail" entry has type "missing"
    And that entry's "loc" is ["query", "msg"]

  Scenario: A msg of 201 characters is rejected with status 422
    When a client sends a GET request to "/api/echo" with a "msg" of 201 characters
    Then the response status code is 422
    And the response body "detail" entry has type "string_too_long"
    And that entry's "ctx" is {"max_length": 200}

  Scenario: A msg of exactly 200 characters is accepted (edge case)
    When a client sends a GET request to "/api/echo" with a "msg" of exactly 200 characters
    Then the response status code is 200
    And the response body field "echo" is the same 200 characters

  Scenario: The 200-character bound is stated in the schema, not in the handler
    When a reader opens "http://localhost:8010/openapi.json"
    Then the "msg" parameter of "GET /api/echo" is required
    And its schema declares "maxLength" 200
    And the handler in "backend/app/routers/echo.py" contains no "len(" check

  Scenario: The response body is defined by a Pydantic schema
    When a reader opens "http://localhost:8010/openapi.json"
    Then the 200 response of "GET /api/echo" references "#/components/schemas/EchoResponse"
    And "EchoResponse" is a Pydantic model in "backend/app/schemas/echo.py"
    When the echo tests are run: "backend/tests/unit/test_echo_unit.py", "backend/tests/integration/test_echo_integration.py" and "backend/tests/unit/test_main_unit.py"
    Then the run passes: no failed or errored test, and the command exits 0
