"""Integration tests for GET /api/time (FEAT-1, BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_server_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Happy path: 200 with an aware ISO 8601 `now` and the UTC timezone label."""
    response = client.get("/api/time")

    assert response.status_code == 200
    payload = response.json()
    assert payload["timezone"] == "UTC"
    assert datetime.fromisoformat(payload["now"]).utcoffset() is not None


def test_get_server_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response tells every cache, the CDN included, not to store it."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_server_time_returns_fresh_now_per_request(
    client: TestClient, monkeypatch
):
    """Criterion 3 (local part): two requests at two clock instants return two values."""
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
    """Error case: the endpoint is read-only and accepts no input."""
    response = client.post("/api/time")

    assert response.status_code == 405
