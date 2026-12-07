"""Integration tests for GET /api/time (BUG-01, FEAT-1), full HTTP request/response cycle."""

from datetime import datetime

from fastapi.testclient import TestClient


def test_get_time_returns_no_store_cache_control(client: TestClient):
    """Criteria 1 and 2: every response tells the CDN not to cache it."""
    response = client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_get_time_returns_200_with_utc_offset_and_timezone(client: TestClient):
    """Criterion 3 (local part): the body carries an explicit UTC offset."""
    response = client.get("/api/time")

    body = response.json()
    assert response.status_code == 200
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")
    assert datetime.fromisoformat(body["now"]).utcoffset().total_seconds() == 0


def test_get_time_twice_returns_different_now_values(client: TestClient):
    """Criterion 3 (local part): the time is computed per request, never reused."""
    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
