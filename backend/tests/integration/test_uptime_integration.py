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
    assert body["uptime_seconds"] >= 0
    assert isinstance(body["started_at"], str)


def test_get_uptime_increases_between_two_calls_a_second_apart(client: TestClient):
    """Criterion 2: uptime grows across two calls one second apart."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert second > first


def test_get_uptime_returns_the_same_started_at_on_every_request(client: TestClient):
    """Criterion 3: the start is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(client: TestClient):
    """Criterion 3: the timestamp ends in the explicit `+00:00` offset."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")


def test_get_uptime_response_schema_is_uptime_response(client: TestClient):
    """Criterion 4: the route's declared 200 response is the UptimeResponse schema."""
    document = client.get("/openapi.json").json()

    schema = document["paths"]["/api/uptime"]["get"]["responses"]["200"]["content"][
        "application/json"
    ]["schema"]
    assert schema == {"$ref": "#/components/schemas/UptimeResponse"}


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
