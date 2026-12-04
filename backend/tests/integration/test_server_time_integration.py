"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle.

No database is needed, so none of these skip on a missing DATABASE_URL.
"""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.services import server_time_service


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Criterion 1: 200, body shape, aware UTC `now`, and the no-store header."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    parsed = datetime.fromisoformat(body["now"])
    assert parsed.utcoffset() == timedelta(0)
    assert response.headers["cache-control"] == "no-store"


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response header tells the CDN not to store it."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_two_requests_return_different_now(
    client: TestClient, monkeypatch
):
    """Criterion 3 (local half): the app layer caches nothing between requests."""
    instants = iter(
        [
            datetime(2026, 12, 4, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 4, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(
        server_time_service, "get_server_time", lambda: next(instants)
    )

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
