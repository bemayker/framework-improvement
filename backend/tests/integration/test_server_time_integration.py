"""Integration tests for GET /api/time (FEAT-1, BUG-01).

The route needs no database; these run the full HTTP cycle through the app.
"""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.routers import server_time


def test_get_time_returns_cache_control_no_store(client: TestClient):
    """BUG-01: the response carries `Cache-Control: no-store`."""
    response = client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Happy path: body has exactly `now` (aware UTC) and `timezone`."""
    response = client.get("/api/time")

    body = response.json()
    assert response.status_code == 200
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    parsed = datetime.fromisoformat(body["now"])
    assert parsed.utcoffset() == timedelta(0)
    assert body["now"].endswith("+00:00")


def test_get_time_returns_different_now_per_request(client: TestClient, monkeypatch):
    """Edge case: each request reads the clock, and each response is no-store."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time, "get_current_server_time", lambda: next(instants))

    first = client.get("/api/time")
    second = client.get("/api/time")

    assert first.json()["now"] == "2026-01-01T00:00:00+00:00"
    assert second.json()["now"] == "2026-01-01T00:00:01+00:00"
    assert first.headers["cache-control"] == "no-store"
    assert second.headers["cache-control"] == "no-store"


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: only GET is declared."""
    response = client.post("/api/time")

    assert response.status_code == 405
