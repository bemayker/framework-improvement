"""Integration tests for GET /api/time (BUG-01), through the real HTTP cycle."""

from datetime import datetime

from fastapi.testclient import TestClient


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """The response forbids storing, so the edge cache cannot serve a stale copy."""
    response = client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["Cache-Control"] == "no-store"


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Happy path: exact key set, `now` an ISO 8601 UTC value with an offset."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")
    parsed = datetime.fromisoformat(body["now"])
    assert parsed.utcoffset().total_seconds() == 0


def test_get_time_returns_different_now_on_consecutive_requests(client: TestClient):
    """Freshness: two requests never return the same stored value."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second > first


def test_post_time_returns_method_not_allowed(client: TestClient):
    """Error case: only GET is served on /api/time."""
    response = client.post("/api/time")

    assert response.status_code == 405
