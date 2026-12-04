"""Integration tests for GET /api/echo (TEST-06), full HTTP request/response cycle."""

from fastapi.testclient import TestClient

from app.schemas.echo import ECHO_MSG_MAX_LENGTH


def test_get_echo_returns_200_with_msg_echoed(client: TestClient):
    """Criterion 1: the given text comes back in the `echo` field."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Criterion 2: a missing msg is FastAPI's standard validation error."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client: TestClient):
    """Criterion 3: 201 characters is rejected by the declared bound."""
    response = client.get("/api/echo", params={"msg": "a" * (ECHO_MSG_MAX_LENGTH + 1)})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client: TestClient):
    """Criterion 3 boundary: exactly 200 characters is accepted."""
    msg = "a" * ECHO_MSG_MAX_LENGTH

    response = client.get("/api/echo", params={"msg": msg})

    assert response.status_code == 200
    assert response.json() == {"echo": msg}


def test_openapi_declares_msg_max_length_200(client: TestClient):
    """Criterion 3: the bound is published in the OpenAPI document."""
    operation = client.get("/openapi.json").json()["paths"]["/api/echo"]["get"]

    msg_param = next(p for p in operation["parameters"] if p["name"] == "msg")
    assert msg_param["required"] is True
    assert msg_param["schema"]["maxLength"] == 200


def test_openapi_declares_echo_response_model(client: TestClient):
    """Criterion 4: the 200 response references the EchoResponse schema."""
    operation = client.get("/openapi.json").json()["paths"]["/api/echo"]["get"]

    ref = operation["responses"]["200"]["content"]["application/json"]["schema"]["$ref"]
    assert ref.endswith("/EchoResponse")
