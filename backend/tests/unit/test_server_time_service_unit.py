"""Unit tests for the server time service and schema (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.schemas.server_time import ServerTimeResponse
from app.services import server_time_service


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    value = server_time_service.get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_returns_fresh_value_per_call(monkeypatch):
    """Edge case: each call reads the clock again instead of reusing a value."""
    instants = iter(
        [
            datetime(2026, 12, 8, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 8, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = server_time_service.get_server_time()
    second = server_time_service.get_server_time()

    assert second - first == timedelta(seconds=1)


def test_server_time_response_serialises_now_with_plus_zero_offset():
    """Edge case: the wire value uses `+00:00`, not Pydantic's default `Z`."""
    response = ServerTimeResponse(
        now=datetime(2026, 12, 8, 10, 4, 19, 123456, tzinfo=timezone.utc),
        timezone="UTC",
    )

    assert response.model_dump(mode="json") == {
        "now": "2026-12-08T10:04:19.123456+00:00",
        "timezone": "UTC",
    }
