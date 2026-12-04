"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Criterion 3 (local part): body shape, and `now` is an aware UTC instant."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)
    assert body["now"].endswith("+00:00")


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response forbids shared caches from storing it."""
    first = client.get("/api/time")
    second = client.get("/api/time")

    assert first.headers["Cache-Control"] == "no-store"
    assert second.headers["Cache-Control"] == "no-store"


def test_get_time_computes_now_per_request(client: TestClient, monkeypatch):
    """Criterion 3 (local part): two requests return two different `now` values."""
    instants = iter(
        [
            datetime(2026, 12, 4, 9, 30, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 4, 9, 30, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_service, "current_utc_time", lambda: next(instants))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first == "2026-12-04T09:30:00+00:00"
    assert second == "2026-12-04T09:30:01+00:00"


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint accepts no input and is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
