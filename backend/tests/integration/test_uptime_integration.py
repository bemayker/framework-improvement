"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle."""

import time

from fastapi.testclient import TestClient


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented keys."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert isinstance(body["started_at"], str)


def test_get_uptime_seconds_increases_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: non-negative, and larger after a real one-second gap."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1.0)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second > first
    assert second - first >= 0.9


def test_get_uptime_started_at_is_stable_across_requests(client: TestClient):
    """Criterion 3: started_at is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(client: TestClient):
    """Criterion 3: the wire value ends in +00:00, not Z and not a local offset."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")


def test_openapi_documents_uptime_response_schema(client: TestClient):
    """Criterion 4: the 200 response references the UptimeResponse schema."""
    openapi = client.get("/openapi.json").json()

    ok_schema = openapi["paths"]["/api/uptime"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]
    assert ok_schema == {"$ref": "#/components/schemas/UptimeResponse"}
    assert set(openapi["components"]["schemas"]["UptimeResponse"]["required"]) == {
        "uptime_seconds",
        "started_at",
    }


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
