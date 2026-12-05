"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_time_returns_200_with_now_and_timezone(client: TestClient):
    """The endpoint answers 200 with the {now, timezone} body in UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response header stops the edge cache."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_two_calls_return_different_now(client: TestClient, monkeypatch):
    """Two requests with an advancing clock return different `now` values."""
    readings = iter(
        [
            datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_service, "_utc_now", lambda: next(readings))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
