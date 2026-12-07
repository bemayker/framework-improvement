"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200 with exactly now and timezone, timezone UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_has_explicit_utc_offset(client: TestClient):
    """Criterion 2: now ends with +00:00 and parses to a zero offset."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert datetime.fromisoformat(now).utcoffset() == timedelta(0)


def test_get_time_now_differs_between_calls_a_second_apart(client: TestClient):
    """Criterion 2: now is computed per request, not cached."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    time.sleep(1.0)
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second - first >= timedelta(seconds=1)


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
