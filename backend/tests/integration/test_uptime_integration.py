"""Integration tests for GET /api/uptime (TEST-07), full HTTP request/response cycle."""

import time
from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.main import create_app


def test_get_uptime_returns_200_with_uptime_and_started_at(client: TestClient):
    """Criterion 1: 200 with exactly the two documented fields."""
    response = client.get("/api/uptime")

    assert response.status_code == 200
    payload = response.json()
    assert set(payload) == {"uptime_seconds", "started_at"}
    assert isinstance(payload["uptime_seconds"], (int, float))
    assert payload["uptime_seconds"] >= 0
    assert payload["started_at"].endswith("+00:00")


def test_get_uptime_seconds_increases_between_calls_a_second_apart(
    client: TestClient,
):
    """Criterion 2: uptime grows by about the time waited between calls."""
    first = client.get("/api/uptime").json()["uptime_seconds"]
    time.sleep(1)
    second = client.get("/api/uptime").json()["uptime_seconds"]

    assert second > first
    assert second - first >= 0.9


def test_get_uptime_started_at_is_captured_once_at_startup(client: TestClient):
    """Criterion 3: started_at is identical across calls and set at startup."""
    first = client.get("/api/uptime").json()["started_at"]
    time.sleep(0.05)
    second = client.get("/api/uptime").json()["started_at"]
    assert first == second

    before_startup = datetime.now(timezone.utc)
    with TestClient(create_app()) as fresh_client:
        after_startup = datetime.now(timezone.utc)
        started_at = datetime.fromisoformat(
            fresh_client.get("/api/uptime").json()["started_at"]
        )

    assert before_startup <= started_at <= after_startup


def test_post_uptime_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only and accepts no input."""
    response = client.post("/api/uptime")

    assert response.status_code == 405
