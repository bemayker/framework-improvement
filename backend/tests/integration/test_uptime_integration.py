"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle.

No database is needed: the endpoint reads only the start captured in the
app's lifespan.
"""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented keys."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], float)
    assert body["uptime_seconds"] >= 0


def test_get_uptime_seconds_increases_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: a call a second later reports a larger value."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1.1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert second > first
    assert second - first >= 1.0


def test_get_uptime_started_at_is_identical_across_requests(client: TestClient):
    """Criterion 3: started_at is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_utc_with_explicit_offset(client: TestClient):
    """Criterion 3: started_at parses as aware UTC and carries the Z designator."""
    started_at = client.get("/api/uptime").json()["started_at"]

    parsed = datetime.fromisoformat(started_at)
    assert parsed.utcoffset() == timedelta(0)
    assert started_at.endswith("Z")


def test_uptime_openapi_response_schema_is_uptime_response(client: TestClient):
    """Criterion 4: the OpenAPI response is the UptimeResponse schema, with date-time."""
    document = client.get("/openapi.json").json()

    response_schema = document["paths"]["/api/uptime"]["get"]["responses"]["200"][
        "content"
    ]["application/json"]["schema"]
    assert response_schema == {"$ref": "#/components/schemas/UptimeResponse"}
    properties = document["components"]["schemas"]["UptimeResponse"]["properties"]
    assert properties["started_at"]["format"] == "date-time"


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
