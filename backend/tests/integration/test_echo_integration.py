"""Integration tests for GET /api/echo (TEST-06); no database needed."""


def test_get_echo_returns_200_with_the_given_message(client):
    """Happy path: the message is echoed back."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422_validation_error(client):
    """Error case: a missing msg is FastAPI's standard 422."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client):
    """Error case: 201 characters is rejected by the schema bound."""
    response = client.get("/api/echo", params={"msg": "a" * 201})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["loc"] == ["query", "msg"]
    assert detail["ctx"]["max_length"] == 200


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client):
    """Edge case: the boundary value is accepted."""
    message = "a" * 200

    response = client.get("/api/echo", params={"msg": message})

    assert response.status_code == 200
    assert response.json() == {"echo": message}


def test_echo_openapi_declares_echo_response_schema(client):
    """The 200 response references the EchoResponse component."""
    document = client.get("/openapi.json").json()

    ok_schema = document["paths"]["/api/echo"]["get"]["responses"]["200"][
        "content"
    ]["application/json"]["schema"]

    assert ok_schema["$ref"].endswith("/EchoResponse")
