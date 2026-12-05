"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.routers import server_time as server_time_router


def test_get_time_returns_200_with_utc_now(client: TestClient):
    """Criterion 1: 200 with `now` carrying a zero UTC offset and `timezone` UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    parsed = datetime.fromisoformat(body["now"])
    assert parsed.utcoffset() == timedelta(0)
    assert body["timezone"] == "UTC"
    assert response.headers["cache-control"] == "no-store"


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response header tells the CDN not to store it."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_two_requests_return_different_now(
    client: TestClient, monkeypatch
):
    """Criterion 3 (local half): each request reads the clock afresh."""
    instants = iter(
        [
            datetime(2026, 12, 5, 17, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 17, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_router, "get_server_time", lambda: next(instants))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
