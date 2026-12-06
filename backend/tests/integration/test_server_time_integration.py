"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Criterion 1: the contract body, with an explicit +00:00 offset."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response carries Cache-Control: no-store."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_returns_different_now_per_request(
    client: TestClient, monkeypatch
):
    """Criterion 3 locally: two requests a second apart return different values."""
    first = datetime(2026, 12, 6, 7, 0, 0, tzinfo=timezone.utc)
    readings = iter([first, first + timedelta(seconds=1)])
    monkeypatch.setattr(
        server_time_service, "get_current_time", lambda: next(readings)
    )

    first_now = client.get("/api/time").json()["now"]
    second_now = client.get("/api/time").json()["now"]

    assert first_now != second_now


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
