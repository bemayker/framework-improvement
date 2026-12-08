"""Integration tests for GET /api/time (BUG-01), full HTTP request/response cycle."""

import time
from datetime import datetime, timedelta

import pytest
from fastapi.testclient import TestClient

from app.main import create_app


@pytest.fixture
def time_client() -> TestClient:
    """A client that skips the app lifespan: the time route needs no database."""
    return TestClient(create_app())


def test_get_time_returns_cache_control_no_store(time_client: TestClient):
    """Criteria 1 and 2: the response forbids caching, so an edge cache cannot serve it stale."""
    response = time_client.get("/api/time")

    assert response.status_code == 200
    assert response.headers["cache-control"] == "no-store"


def test_get_time_returns_200_with_utc_now(time_client: TestClient):
    """Criterion 1: the body carries a UTC ISO 8601 `now` and the timezone label."""
    response = time_client.get("/api/time")

    assert response.status_code == 200
    payload = response.json()
    assert payload["timezone"] == "UTC"
    assert response.headers["cache-control"] == "no-store"
    parsed = datetime.fromisoformat(payload["now"])
    assert parsed.utcoffset() == timedelta(0)


def test_get_time_returns_a_fresh_now_on_each_request(time_client: TestClient):
    """Criterion 3 (local proxy): two requests apart in time return different values."""
    first = time_client.get("/api/time").json()["now"]
    time.sleep(0.01)
    second = time_client.get("/api/time").json()["now"]

    assert first != second


def test_post_time_returns_405_method_not_allowed(time_client: TestClient):
    """Error case: the endpoint is read-only."""
    response = time_client.post("/api/time")

    assert response.status_code == 405
