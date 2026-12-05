"""Integration tests for GET /api/time (FEAT-1, recreated by BUG-01), full HTTP cycle."""

from datetime import datetime, timedelta, timezone

from fastapi.testclient import TestClient

from app.services import time_service


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Shape: 200, exactly the keys now and timezone, now an aware UTC ISO 8601 string."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")
    parsed = datetime.fromisoformat(body["now"])
    assert parsed.utcoffset() == timedelta(0)


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """BUG-01 criteria 1 and 2: the response header stops the CDN storing the response."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_two_calls_return_different_now(client: TestClient, monkeypatch):
    """BUG-01 criterion 3, local part: each request computes a fresh now.

    The clock is patched with two fixed instants so the test cannot flake on a same-tick read.
    """
    instants = iter(
        [
            datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 12, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(time_service, "datetime", FakeDatetime)

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
