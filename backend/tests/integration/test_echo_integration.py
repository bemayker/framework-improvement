"""Integration tests for GET /api/echo (TEST-06)."""

from app.schemas.echo import ECHO_MSG_MAX_LENGTH


def test_get_echo_with_msg_returns_200_with_echoed_text(client):
    """Criterion 1: the text is echoed back."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client):
    """Criterion 2: a missing msg is a standard validation error."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client):
    """Criterion 3: 201 characters fails the declared bound."""
    response = client.get("/api/echo", params={"msg": "a" * 201})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["ctx"]["max_length"] == 200


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client):
    """Boundary: exactly 200 characters is accepted and echoed."""
    text = "a" * 200

    response = client.get("/api/echo", params={"msg": text})

    assert response.status_code == 200
    assert response.json() == {"echo": text}


def _echo_operation(client) -> dict:
    """Return the OpenAPI operation object for GET /api/echo."""
    return client.get("/openapi.json").json()["paths"]["/api/echo"]["get"]


def test_openapi_declares_msg_max_length_200(client):
    """Criterion 3: the bound is published as declarative schema, required."""
    parameter = next(
        p for p in _echo_operation(client)["parameters"] if p["name"] == "msg"
    )

    assert parameter["required"] is True
    assert parameter["schema"]["maxLength"] == ECHO_MSG_MAX_LENGTH


def test_openapi_get_echo_response_references_echo_response_schema(client):
    """Criterion 4: the 200 response is the EchoResponse component."""
    schema = _echo_operation(client)["responses"]["200"]["content"][
        "application/json"
    ]["schema"]

    assert schema["$ref"].endswith("/EchoResponse")
