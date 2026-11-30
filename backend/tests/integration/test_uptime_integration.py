"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle."""

import time
from datetime import datetime

from fastapi.testclient import TestClient


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented keys."""
    response = client.get("/api/uptime")
    body = response.json()

    assert response.status_code == 200
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert body["uptime_seconds"] >= 0
    datetime.fromisoformat(body["started_at"])


def test_get_uptime_seconds_increases_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: a one-second wait, because the criterion is defined in wall time."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1.1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert second - first >= 1.0


def test_get_uptime_started_at_is_identical_across_requests(client: TestClient):
    """Criterion 3: started_at is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_serialised_in_utc_with_explicit_offset(
    client: TestClient,
):
    """Criterion 3: the timestamp ends with +00:00 and parses to a zero offset."""
    started_at = client.get("/api/uptime").json()["started_at"]
    offset = datetime.fromisoformat(started_at).utcoffset()

    assert started_at.endswith("+00:00")
    assert offset is not None
    assert offset.total_seconds() == 0


def test_get_uptime_openapi_declares_uptime_response_schema(client: TestClient):
    """Criterion 4: the 200 response references the UptimeResponse schema."""
    response = client.get("/openapi.json")
    schema = response.json()["paths"]["/api/uptime"]["get"]["responses"]["200"][
        "content"
    ]["application/json"]["schema"]

    assert response.status_code == 200
    assert schema["$ref"] == "#/components/schemas/UptimeResponse"


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
