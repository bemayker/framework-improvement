"""Integration tests for GET /api/time (FEAT-1, BUG-01), full HTTP cycle."""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_utc_now_and_timezone(client: TestClient):
    """The endpoint answers 200 with an offset-explicit UTC now and timezone UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert body["timezone"] == "UTC"
    assert body["now"].endswith("+00:00")
    assert datetime.fromisoformat(body["now"]).utcoffset() == timedelta(0)


def test_get_time_sets_cache_control_no_store(client: TestClient):
    """BUG-01: the CDN must not cache the response."""
    response = client.get("/api/time")

    assert response.headers["Cache-Control"] == "no-store"


def test_get_time_now_differs_between_requests(client: TestClient):
    """BUG-01: each request computes its own now."""
    first = client.get("/api/time").json()["now"]
    time.sleep(0.01)
    second = client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Only reachable error case: the endpoint is read-only."""
    response = client.post("/api/time")

    assert response.status_code == 405
