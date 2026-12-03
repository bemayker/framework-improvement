"""Integration tests for GET /api/uptime (TEST-07), through the real HTTP cycle.

No database is needed: the endpoint persists nothing.
"""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_uptime_returns_200_with_uptime_seconds_and_started_at(client: TestClient):
    """Happy path: 200 with exactly the two documented keys and types."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"uptime_seconds", "started_at"}
    assert isinstance(body["uptime_seconds"], (int, float))
    assert isinstance(body["started_at"], str)


def test_get_uptime_seconds_is_non_negative_and_increases_a_second_later(client: TestClient):
    """Two calls a real second apart: both non-negative, the second larger."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert first >= 0
    assert second > first


def test_get_uptime_started_at_is_identical_across_requests(client: TestClient):
    """started_at is captured once, so two requests return the same string."""
    first = client.get("/api/uptime").json()["started_at"]
    second = client.get("/api/uptime").json()["started_at"]

    assert first == second


def test_get_uptime_started_at_is_iso_8601_utc_with_explicit_offset(client: TestClient):
    """started_at ends in +00:00 and parses to a zero UTC offset."""
    started_at = client.get("/api/uptime").json()["started_at"]

    assert started_at.endswith("+00:00")
    assert datetime.fromisoformat(started_at).utcoffset() == timedelta(0)


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
