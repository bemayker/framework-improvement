"""Integration tests for GET /api/time (FEAT-1) over the real HTTP cycle."""

from datetime import UTC, datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.routers import server_time


def test_get_time_returns_200_with_now_and_timezone_utc(client: TestClient):
    """Happy path: 200 with exactly the keys now and timezone."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """The offset is pinned to +00:00, never Z, with a fixed-width fraction."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert len(now) == len("2026-12-04T15:58:52.123456+00:00")


def test_get_time_now_is_current_utc_time(client: TestClient):
    """The value is the real clock: aware, and within 5 seconds of the test's own."""
    before = datetime.now(UTC)
    now = datetime.fromisoformat(client.get("/api/time").json()["now"])
    after = datetime.now(UTC)

    assert now.tzinfo is not None
    assert before - timedelta(seconds=5) <= now <= after + timedelta(seconds=5)


def test_get_time_computes_now_per_request(
    client: TestClient, monkeypatch: pytest.MonkeyPatch
):
    """Two calls one second apart return those two instants, so nothing is cached."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=UTC),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=UTC),
        ]
    )
    monkeypatch.setattr(server_time, "_utc_now", lambda: next(instants))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first == "2026-01-01T00:00:00.000000+00:00"
    assert second == "2026-01-01T00:00:01.000000+00:00"


def test_post_time_returns_405(client: TestClient):
    """Error case: the endpoint takes no input, so POST is not allowed."""
    response = client.post("/api/time")

    assert response.status_code == 405
