"""Integration tests for GET /api/echo (TEST-06), full HTTP request/response cycle."""

from fastapi.testclient import TestClient

from app.schemas.echo import ECHO_MSG_MAX_LENGTH


def test_get_echo_with_msg_returns_200_with_echoed_text(client: TestClient):
    """Criterion 1: the given text comes back under the `echo` key."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Criterion 2: a missing `msg` is the framework's standard validation error."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail[0]["type"] == "missing"
    assert detail[0]["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client: TestClient):
    """Criterion 3: one character past the bound is rejected."""
    response = client.get("/api/echo", params={"msg": "a" * (ECHO_MSG_MAX_LENGTH + 1)})

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail[0]["type"] == "string_too_long"
    assert detail[0]["loc"] == ["query", "msg"]


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client: TestClient):
    """Criterion 3 boundary: exactly 200 characters is accepted."""
    message = "a" * ECHO_MSG_MAX_LENGTH

    response = client.get("/api/echo", params={"msg": message})

    assert response.status_code == 200
    assert response.json() == {"echo": message}


def test_openapi_declares_msg_max_length_200(client: TestClient):
    """Criterion 3: the bound is declared, so the published schema carries it."""
    parameters = client.get("/openapi.json").json()["paths"]["/api/echo"]["get"][
        "parameters"
    ]

    msg_parameter = next(p for p in parameters if p["name"] == "msg")
    assert msg_parameter["required"] is True
    assert msg_parameter["schema"]["maxLength"] == 200
