"""Integration tests for GET /api/time through the full HTTP cycle (FEAT-1).

The endpoint reads a clock and needs no database, so these tests use only the
session `client` fixture.
"""

import time
from datetime import datetime, timedelta

from fastapi.testclient import TestClient


def test_get_time_returns_200_with_now_and_utc_timezone(client: TestClient):
    """Happy path: 200, exactly the keys `now` and `timezone`, timezone UTC."""
    response = client.get("/api/time")

    assert response.status_code == 200
    body = response.json()
    assert set(body) == {"now", "timezone"}
    assert body["timezone"] == "UTC"


def test_get_time_now_ends_with_plus_zero_offset(client: TestClient):
    """The offset is exactly `+00:00` and the value parses as aware UTC."""
    now = client.get("/api/time").json()["now"]

    assert now.endswith("+00:00")
    assert not now.endswith("Z")
    parsed = datetime.fromisoformat(now)
    assert parsed.utcoffset() == timedelta(0)


def test_get_time_two_calls_a_second_apart_differ(client: TestClient):
    """Per-request freshness: calls one second apart differ by at least a second."""
    first = datetime.fromisoformat(client.get("/api/time").json()["now"])
    time.sleep(1)
    second = datetime.fromisoformat(client.get("/api/time").json()["now"])

    assert second != first
    assert second - first >= timedelta(seconds=1)


def test_post_time_returns_405_method_not_allowed(client: TestClient):
    """Error case: any method other than GET is rejected with 405."""
    response = client.post("/api/time")

    assert response.status_code == 405
