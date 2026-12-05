"""Integration tests for GET /api/time (FEAT-1, BUG-01), full HTTP cycle.

The endpoint reads the clock, not the database, so these tests need no
DATABASE_URL.
"""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_no_store_cache_control(client: TestClient):
    """Criteria 1 and 2: the response is 200 and carries Cache-Control: no-store."""
    response = client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_get_time_returns_now_in_utc(client: TestClient):
    """Criterion 3 (app side): the body names UTC and parses with a zero offset."""
    payload = client.get("/api/time").json()

    assert payload["timezone"] == "UTC"
    assert datetime.fromisoformat(payload["now"]).utcoffset() == timedelta(0)


def test_get_time_returns_different_now_on_consecutive_requests(
    client: TestClient, monkeypatch
):
    """Criterion 3 (app side): each request reflects its own clock reading.

    The clock is scripted instead of slept on, so the test is deterministic.
    """
    first_reading = datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc)
    second_reading = datetime(2026, 12, 5, 10, 0, 1, tzinfo=timezone.utc)
    readings = iter([first_reading, second_reading])
    monkeypatch.setattr(
        "app.routers.server_time.get_server_time", lambda: next(readings)
    )

    first = client.get("/api/time")
    second = client.get("/api/time")

    assert first.json()["now"] == first_reading.isoformat()
    assert second.json()["now"] == second_reading.isoformat()
    assert first.headers["cache-control"] == "no-store"
    assert second.headers["cache-control"] == "no-store"


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only and accepts no input."""
    response = client.post("/api/time")

    assert response.status_code == 405
