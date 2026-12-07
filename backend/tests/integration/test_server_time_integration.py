"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

from datetime import UTC, datetime, timedelta

from fastapi.testclient import TestClient


def test_get_server_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200 with exactly `now` and `timezone` = "UTC"."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_server_time_now_has_explicit_plus_zero_offset(client: TestClient):
    """Criterion 2: the live body ends `+00:00` and parses to a zero offset."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert not now.endswith("Z")
    assert datetime.fromisoformat(now).utcoffset() == timedelta(0)


def test_get_server_time_now_differs_between_requests(client: TestClient, monkeypatch):
    """Criterion 2: two requests, clock one second apart, return different values."""
    readings = iter(
        [
            datetime(2026, 12, 7, 22, 0, 0, tzinfo=UTC),
            datetime(2026, 12, 7, 22, 0, 1, tzinfo=UTC),
        ]
    )
    monkeypatch.setattr("app.routers.server_time.utc_now", lambda: next(readings))

    first = client.get("/api/time").json()["now"]
    second = client.get("/api/time").json()["now"]

    assert first == "2026-12-07T22:00:00+00:00"
    assert second == "2026-12-07T22:00:01+00:00"


def test_get_server_time_now_tracks_real_clock(client: TestClient):
    """Criterion 2: with the real clock, `now` falls between the request's bounds."""
    before = datetime.now(UTC)
    now = datetime.fromisoformat(client.get("/api/time").json()["now"])
    after = datetime.now(UTC)

    assert before <= now <= after


def test_post_server_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
