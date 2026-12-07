"""Integration tests for GET /api/uptime (TEST-07).

No database is needed: the endpoint only reads state captured by create_app().
"""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient

from app.main import create_app


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented fields."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert datetime.fromisoformat(body["started_at"])


def test_get_uptime_seconds_increases_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: non-negative, and larger on a call a second later."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1.1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second > first
    assert second - first >= 1.0


def test_get_uptime_started_at_is_identical_across_requests(client: TestClient):
    """Criterion 3: the start is captured once, not recomputed per request."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_has_explicit_utc_offset(client: TestClient):
    """Criterion 3: serialised with `+00:00`, not `Z` or a bare local time."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")
    assert datetime.fromisoformat(started_at).utcoffset() == timedelta(0)


def test_get_uptime_openapi_declares_uptime_response_schema():
    """Criterion 4: the OpenAPI document names UptimeResponse for the route."""
    schema = TestClient(create_app()).get("/openapi.json").json()

    ok_response = schema["paths"]["/api/uptime"]["get"]["responses"]["200"]
    ref = ok_response["content"]["application/json"]["schema"]["$ref"]
    assert ref.endswith("/UptimeResponse")


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: only GET is registered for the route."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
