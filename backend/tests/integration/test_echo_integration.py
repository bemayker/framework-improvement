"""Integration tests for GET /api/echo (TEST-06); no database is touched."""

from fastapi.testclient import TestClient


def test_get_echo_returns_200_with_echoed_msg(client: TestClient):
    """Criterion 1: the msg is echoed back with 200."""
    response = client.get("/api/echo", params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Criterion 2: a missing msg is FastAPI's standard 422."""
    response = client.get("/api/echo")

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client: TestClient):
    """Criterion 3: 201 characters is rejected by the declared bound."""
    response = client.get("/api/echo", params={"msg": "a" * 201})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client: TestClient):
    """Criterion 3 boundary: exactly 200 characters is accepted."""
    response = client.get("/api/echo", params={"msg": "a" * 200})

    assert response.status_code == 200
    assert response.json() == {"echo": "a" * 200}


def test_openapi_declares_msg_max_length_200(client: TestClient):
    """Criterion 3: the bound is declared in the schema as maxLength 200."""
    parameters = client.get("/openapi.json").json()["paths"]["/api/echo"]["get"][
        "parameters"
    ]
    msg_parameter = next(item for item in parameters if item["name"] == "msg")

    assert msg_parameter["required"] is True
    assert msg_parameter["schema"]["maxLength"] == 200
