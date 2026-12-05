"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

from datetime import datetime

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200 with exactly the keys now and timezone."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() is not None


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """Criterion 2: the exact "+00:00" suffix on the wire, not "Z"."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert not now.endswith("Z")


def test_get_time_two_calls_return_different_now(client: TestClient):
    """Criterion 2: now is computed per request and moves forward."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second > first


def test_openapi_declares_server_time_response_for_time_route(client: TestClient):
    """Criterion 3: the route's 200 response references the ServerTimeResponse schema."""
    spec = client.get("/openapi.json").json()

    ref = spec["paths"]["/api/time"]["get"]["responses"]["200"]["content"]["application/json"]["schema"]["$ref"]
    assert ref.endswith("/ServerTimeResponse")


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
