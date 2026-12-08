"""Unit tests for the server time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_a_timezone_aware_utc_datetime():
    """Happy path: the value is aware and its offset is UTC."""
    value = get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_returns_a_new_value_on_each_call(monkeypatch):
    """Edge case: the clock is read per call, never cached at module level."""
    instants = iter(
        [
            datetime(2026, 12, 8, 9, 30, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 8, 9, 30, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        """Stand-in for the datetime class that hands out scripted instants."""

        @staticmethod
        def now(tz):
            """Return the next scripted instant, asserting UTC was requested."""
            assert tz is timezone.utc
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert get_server_time() != get_server_time()
