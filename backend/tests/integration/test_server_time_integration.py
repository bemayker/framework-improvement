"""Integration tests for GET /api/time (FEAT-1, BUG-01), full HTTP cycle."""

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_server_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response carries Cache-Control: no-store."""
    response = client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_get_server_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Criterion 3 (shape): now carries an explicit UTC offset, timezone is UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    payload = response.json()
    assert payload["timezone"] == "UTC"
    parsed = datetime.fromisoformat(payload["now"])
    assert parsed.utcoffset() is not None
    assert parsed.utcoffset().total_seconds() == 0


def test_get_server_time_returns_fresh_now_per_request(client: TestClient, monkeypatch):
    """Criterion 3 (freshness): two requests return two different now values."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(
        server_time_service, "get_current_utc_time", lambda: next(instants)
    )

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_server_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
