"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient

from app.routers.server_time import NO_STORE


def test_get_time_returns_200_with_now_and_timezone(client: TestClient):
    """Happy path: exact key set, UTC timezone label."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_has_explicit_utc_offset(client: TestClient):
    """Edge case: `now` parses as ISO 8601 and its offset is zero."""
    parsed = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert parsed.utcoffset() == timedelta(0)


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """Criteria 1 to 3: the response tells any CDN not to store it."""
    response = client.get("/api/time")

    assert NO_STORE == "no-store"
    assert response.headers["cache-control"] == NO_STORE


def test_get_time_two_calls_return_different_now(client: TestClient):
    """Criterion 3 locally: each request computes its own time, nothing is memoised."""
    first = client.get("/api/time").json()["now"]
    time.sleep(0.01)
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
