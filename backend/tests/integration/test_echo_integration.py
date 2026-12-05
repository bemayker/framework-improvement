"""Integration tests for GET /api/echo (TEST-06).

The endpoint touches no database, so these use only the session client.
"""

from fastapi.testclient import TestClient

ECHO_PATH = "/api/echo"
MAX_LENGTH = 200


def test_get_echo_returns_200_with_given_msg(client: TestClient):
    """Criterion 1: msg=hello is echoed back as exactly {"echo": "hello"}."""
    response = client.get(ECHO_PATH, params={"msg": "hello"})

    assert response.status_code == 200
    assert response.json() == {"echo": "hello"}


def test_get_echo_returns_url_decoded_msg(client: TestClient):
    """Criterion 1: percent-encoded query text comes back decoded."""
    response = client.get(f"{ECHO_PATH}?msg=hello%20world%21")

    assert response.status_code == 200
    assert response.json() == {"echo": "hello world!"}


def test_get_echo_without_msg_returns_422_validation_error(client: TestClient):
    """Criterion 2: a missing msg is FastAPI's standard 422."""
    response = client.get(ECHO_PATH)

    assert response.status_code == 422
    first_error = response.json()["detail"][0]
    assert first_error["type"] == "missing"
    assert first_error["loc"] == ["query", "msg"]


def test_get_echo_with_msg_over_200_chars_returns_422(client: TestClient):
    """Criterion 3: 201 characters is rejected by the declared bound."""
    response = client.get(ECHO_PATH, params={"msg": "a" * (MAX_LENGTH + 1)})

    assert response.status_code == 422
    first_error = response.json()["detail"][0]
    assert first_error["type"] == "string_too_long"
    assert first_error["loc"] == ["query", "msg"]


def test_get_echo_with_msg_of_exactly_200_chars_returns_200(client: TestClient):
    """Criterion 3 boundary: exactly 200 characters is accepted and echoed."""
    msg = "a" * MAX_LENGTH

    response = client.get(ECHO_PATH, params={"msg": msg})

    assert response.status_code == 200
    assert response.json() == {"echo": msg}


def test_echo_openapi_declares_msg_max_length_200(client: TestClient):
    """Criterion 3: the bound is in the declaration, visible in OpenAPI."""
    operation = client.get("/openapi.json").json()["paths"][ECHO_PATH]["get"]

    msg_parameter = next(p for p in operation["parameters"] if p["name"] == "msg")
    assert msg_parameter["in"] == "query"
    assert msg_parameter["required"] is True
    assert msg_parameter["schema"]["maxLength"] == MAX_LENGTH


def test_echo_openapi_response_schema_is_echo_response(client: TestClient):
    """Criterion 4: the 200 response is the EchoResponse Pydantic schema."""
    openapi = client.get("/openapi.json").json()
    operation = openapi["paths"][ECHO_PATH]["get"]

    ok_schema = operation["responses"]["200"]["content"]["application/json"]["schema"]
    assert ok_schema["$ref"] == "#/components/schemas/EchoResponse"
    component = openapi["components"]["schemas"]["EchoResponse"]
    assert component["required"] == ["echo"]
    assert component["properties"]["echo"]["type"] == "string"
