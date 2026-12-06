Feature: TEST-06 Echo endpoint
  As a caller of the Task Notes API
  I want GET /api/echo?msg={text} to return the text I sent
  So that I can prove the API is reachable and that query-string handling works end to end

  Background:
    Given the Task Notes backend runs from docker-compose.yml
    And the backend API is published on the host at "http://localhost:8010"

  Scenario: A msg is echoed back with status 200
    When a client sends a GET request to "/api/echo?msg=hello"
    Then the response status code is 200
    And the response body is {"echo": "hello"}

  Scenario: A request with no msg is rejected with status 422
    When a client sends a GET request to "/api/echo" with no query string
    Then the response status code is 422
    And the response body "detail" list has one entry whose "type" is "missing"
    And that entry's "loc" is ["query", "msg"]

  Scenario: A msg longer than 200 characters is rejected with status 422
    When a client sends a GET request to "/api/echo" with a "msg" of 201 characters
    Then the response status code is 422
    And the response body "detail" list has one entry whose "type" is "string_too_long"
    And that entry's "loc" is ["query", "msg"]
    And the API docs at "/docs" show the "msg" parameter as required with a maximum length of 200

  Scenario: A msg of exactly 200 characters is accepted (edge case)
    When a client sends a GET request to "/api/echo" with a "msg" of exactly 200 characters
    Then the response status code is 200
    And the response body field "echo" is those same 200 characters

  Scenario: The response body is defined by a Pydantic schema
    When I open the API docs at "/docs" and expand "GET /api/echo"
    Then its 200 response names the "EchoResponse" schema
    And that schema has one string field "echo"
    And the schema's own unit tests and the echo integration tests run and pass
