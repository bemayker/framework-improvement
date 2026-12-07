"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """Criterion 1: the body carries `now` (aware UTC) and `timezone`."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 and 2: the response forbids storage by any cache."""
    response = client.get("/api/time")

    assert response.headers["cache-control"] == "no-store"


def test_get_time_computes_now_per_request(client: TestClient):
    """Criterion 3 (code side): two requests return two freshly computed values."""
    first = datetime(2026, 12, 7, 11, 0, 0, tzinfo=timezone.utc)
    second = first + timedelta(seconds=1)

    with patch("app.routers.server_time.get_server_now", side_effect=[first, second]):
        first_body = client.get("/api/time").json()
        second_body = client.get("/api/time").json()

    assert first_body["now"] == first.isoformat()
    assert second_body["now"] == second.isoformat()


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
