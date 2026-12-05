"""Integration tests for GET /api/echo (TEST-06)."""

from fastapi.testclient import TestClient


def test_get_echo_returns_200_with_echoed_msg(client: TestClient):
    """Happy path: the msg is echoed back."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Error case: a missing msg is FastAPI's standard 422."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_characters_returns_422(client: TestClient):
    """Error case: 201 characters is rejected by schema validation."""
    response = client.get("/api/echo", params={"msg": "a" * 201})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["loc"] == ["query", "msg"]
    assert detail["ctx"] == {"max_length": 200}


def test_get_echo_with_msg_of_200_characters_returns_200(client: TestClient):
    """Edge case: exactly 200 characters is accepted."""
    msg = "a" * 200

    response = client.get("/api/echo", params={"msg": msg})

    assert response.status_code == 200
    assert response.json() == {"echo": msg}


def test_get_echo_openapi_response_references_echo_response_schema(
    client: TestClient,
):
    """The 200 response is declared by the EchoResponse schema."""
    document = client.get("/openapi.json").json()

    ok_schema = document["paths"]["/api/echo"]["get"]["responses"]["200"][
        "content"
    ]["application/json"]["schema"]
    assert ok_schema == {"$ref": "#/components/schemas/EchoResponse"}
