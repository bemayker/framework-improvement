"""Integration tests for GET /api/time (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta

from app.services import server_time_service


def test_get_server_time_returns_200_with_utc_now(client):
    """Happy path: 200, the contract's body shape, UTC offset and zone."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)
    assert body["now"].endswith("+00:00")


def test_get_server_time_sets_cache_control_no_store(client):
    """The response carries Cache-Control: no-store so the CDN never stores it."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_server_time_computes_now_per_request(client, monkeypatch):
    """Two requests get distinct values: the time is computed per request."""
    values = iter(["2026-12-06T08:00:00+00:00", "2026-12-06T08:00:01+00:00"])
    monkeypatch.setattr(
        server_time_service, "get_current_utc_time", lambda: next(values)
    )

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_server_time_returns_405(client):
    """Error case: only GET is allowed on /api/time."""
    response = client.post("/api/time")

    assert response.status_code == 405
