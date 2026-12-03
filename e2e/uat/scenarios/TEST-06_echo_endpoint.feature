Feature: TEST-06 Echo endpoint
  As a caller of the Task Notes API
  I want GET /api/echo?msg={text} to return the text I sent
  So that I can prove the API is reachable and that query-string handling works end to end

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: A msg query parameter is echoed back with status 200
    When a client sends a GET request to "/api/echo?msg=hello"
    Then the response status code is 200
    And the response body is {"echo": "hello"}

  Scenario: A missing msg answers 422 with the standard validation response
    When a client sends a GET request to "/api/echo" with no query string
    Then the response status code is 422
    And the response body field "detail" is a list whose first entry has type "missing"
    And that entry's "loc" is ["query", "msg"]
    And the response is neither a 500 nor an empty 200

  Scenario: A msg longer than 200 characters answers 422
    When a client sends a GET request to "/api/echo" with a "msg" of 201 characters
    Then the response status code is 422
    And the response body field "detail" has a first entry with type "string_too_long"
    And that entry's "ctx" is {"max_length": 200}
    And the 200-character bound is declared in backend/app/schemas/echo.py, not checked in the route handler

  Scenario: The response body is defined by a Pydantic schema
    When a client opens "/docs" on the backend
    Then the "GET /api/echo" operation is listed
    And its 200 response documents the schema "EchoResponse" with one string property "echo"

  Scenario: A msg of exactly 200 characters is accepted (edge case)
    When a client sends a GET request to "/api/echo" with a "msg" of exactly 200 characters
    Then the response status code is 200
    And the response body field "echo" equals the 200 characters that were sent
