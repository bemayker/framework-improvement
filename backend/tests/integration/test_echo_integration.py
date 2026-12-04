"""Integration tests for GET /api/echo (FEAT-1). No database needed."""

from fastapi.testclient import TestClient


def test_get_echo_returns_msg_verbatim(client: TestClient):
    """Happy path: the decoded `msg` comes back untouched, spaces included."""
    response = client.get("/api/echo", params={"msg": " hello world "})

    assert response.status_code == 200
    assert response.json() == {"echo": " hello world "}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Error case: `msg` is required, so FastAPI rejects its absence."""
    response = client.get("/api/echo")

    assert response.status_code == 422
