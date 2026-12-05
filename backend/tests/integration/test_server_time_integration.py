"""Integration tests for GET /api/time (BUG-01): the real HTTP cycle."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service


def test_get_time_returns_200_with_utc_now_and_timezone(client):
    """Happy path: 200, exactly the two keys, `now` an aware UTC timestamp."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)


def test_get_time_returns_cache_control_no_store(client):
    """BUG-01: the response forbids caching, so an edge cache cannot go stale."""
    response = client.get("/api/time")

    assert response.headers["Cache-Control"] == "no-store"


def test_get_time_returns_different_now_per_request(client, monkeypatch):
    """Two requests get two distinct values, with no sleep to make them differ."""
    moments = iter(
        [
            datetime(2026, 12, 5, 18, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 18, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(
        server_time_service, "get_current_server_time", lambda: next(moments)
    )

    first = client.get("/api/time").json()
    second = client.get("/api/time").json()

    assert first["now"] != second["now"]


def test_post_time_returns_405(client):
    """Error case: the route accepts GET only."""
    response = client.post("/api/time")

    assert response.status_code == 405
