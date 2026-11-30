"""Integration tests for GET /api/echo (TEST-06)."""

from fastapi.testclient import TestClient

from app.schemas.echo import ECHO_MSG_MAX_LENGTH


def test_get_echo_returns_200_with_message_echoed(client: TestClient):
    """Happy path: the msg comes back under the echo key."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Error case: a missing msg is FastAPI's standard validation response."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail[0]["type"] == "missing"
    assert detail[0]["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client: TestClient):
    """Error case: a 201-character msg is rejected by the schema bound."""
    response = client.get(
        "/api/echo", params={"msg": "a" * (ECHO_MSG_MAX_LENGTH + 1)}
    )

    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail[0]["type"] == "string_too_long"
    assert detail[0]["loc"] == ["query", "msg"]


def test_get_echo_with_msg_of_200_chars_returns_200(client: TestClient):
    """Edge case: a msg of exactly 200 characters is accepted."""
    msg = "a" * ECHO_MSG_MAX_LENGTH

    response = client.get("/api/echo", params={"msg": msg})

    assert response.status_code == 200
    assert response.json() == {"echo": msg}
