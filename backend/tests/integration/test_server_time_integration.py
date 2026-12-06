"""Integration tests for GET /api/time (FEAT-1), full HTTP request/response cycle."""

from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_server_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Criterion 1: 200 with exactly `now` and `timezone`, timezone UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_server_time_now_ends_with_plus_zero_offset(client: TestClient):
    """Criterion 2: `now` is aware UTC and ends with `+00:00`, not `Z`."""
    now = client.get("/api/time").json()["now"]

    parsed = datetime.fromisoformat(now)
    assert parsed.utcoffset() == timedelta(0)
    assert now.endswith("+00:00")
    assert not now.endswith("Z")


def test_get_server_time_now_is_fresh_per_request(client: TestClient):
    """Criterion 2: two consecutive requests return increasing `now` values."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second > first


def test_post_server_time_returns_405_method_not_allowed(client: TestClient):
    """The endpoint is read-only: any other method is rejected."""
    response = client.post("/api/time")

    assert response.status_code == 405
