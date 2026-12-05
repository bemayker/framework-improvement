"""Integration tests for GET /api/echo (TEST-06), full HTTP request/response cycle."""

from fastapi.testclient import TestClient

ECHO_PATH = "/api/echo"


def test_get_echo_returns_200_with_echoed_msg(client: TestClient):
    """Criterion 1: the endpoint returns the text it was given."""
    response = client.get(ECHO_PATH, params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_without_msg_returns_422(client: TestClient):
    """Criterion 2: a missing msg is the standard validation error."""
    response = client.get(ECHO_PATH)

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "missing"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_201_char_msg_returns_422(client: TestClient):
    """Criterion 3: a msg over 200 characters is rejected."""
    response = client.get(ECHO_PATH, params={"msg": "a" * 201})

    assert response.status_code == 422
    detail = response.json()["detail"][0]
    assert detail["type"] == "string_too_long"
    assert detail["loc"] == ["query", "msg"]


def test_get_echo_with_200_char_msg_returns_200(client: TestClient):
    """Criterion 3 edge: exactly 200 characters is allowed."""
    msg = "a" * 200

    response = client.get(ECHO_PATH, params={"msg": msg})

    assert response.status_code == 200
    assert response.json() == {"echo": msg}


def test_openapi_echo_msg_parameter_declares_max_length_200(client: TestClient):
    """Criterion 3: the bound is declared in the schema, not hand-checked."""
    operation = client.get("/openapi.json").json()["paths"][ECHO_PATH]["get"]

    msg_parameter = next(p for p in operation["parameters"] if p["name"] == "msg")
    assert msg_parameter["in"] == "query"
    assert msg_parameter["required"] is True
    assert msg_parameter["schema"]["maxLength"] == 200


def test_openapi_echo_200_response_references_echo_response_schema(client: TestClient):
    """Criterion 4: the 200 body is the EchoResponse Pydantic schema."""
    operation = client.get("/openapi.json").json()["paths"][ECHO_PATH]["get"]

    schema = operation["responses"]["200"]["content"]["application/json"]["schema"]
    assert schema == {"$ref": "#/components/schemas/EchoResponse"}
