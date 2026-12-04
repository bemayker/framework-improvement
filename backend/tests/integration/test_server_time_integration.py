"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.routers import server_time as server_time_router


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """FEAT-1 contract: 200 with a `now` value and `timezone` of UTC."""
    response = client.get("/api/time")

    body = response.json()
    assert response.status_code == 200
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_has_explicit_utc_offset(client: TestClient):
    """FEAT-1 contract: `now` is ISO 8601 with an explicit zero offset, never naive."""
    response = client.get("/api/time")

    raw_now = response.json()["now"]
    assert raw_now.endswith("Z") or raw_now.endswith("+00:00")
    parsed = datetime.fromisoformat(raw_now)
    assert parsed.utcoffset() == timedelta(0)


def test_get_time_returns_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response tells a CDN not to cache it."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_now_differs_between_requests(client: TestClient, monkeypatch):
    """Criterion 3 proxy: `now` is computed per request, not served from a cache.

    The clock is patched to two distinct instants so the test is deterministic
    rather than relying on wall-clock resolution.
    """
    instants = iter(
        [
            datetime(2026, 12, 4, 16, 44, 30, tzinfo=timezone.utc),
            datetime(2026, 12, 4, 16, 44, 31, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(
        server_time_router, "get_current_utc_time", lambda: next(instants)
    )

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
