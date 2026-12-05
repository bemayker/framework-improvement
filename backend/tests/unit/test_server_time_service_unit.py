"""Unit tests for the server-time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import SERVER_TIMEZONE, get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the result is timezone-aware with a zero UTC offset."""
    result = get_server_time()

    assert result.tzinfo is not None
    assert result.utcoffset() == timedelta(0)


def test_get_server_time_is_computed_per_call(monkeypatch):
    """Edge case: each call reads the clock again; nothing is cached."""
    first = datetime(2026, 12, 5, 17, 0, 0, tzinfo=timezone.utc)
    second = datetime(2026, 12, 5, 17, 0, 1, tzinfo=timezone.utc)
    clock_values = iter([first, second])

    class FakeDatetime:
        """Stand-in for the datetime class that yields successive instants."""

        @staticmethod
        def now(tz=None):
            """Return the next scripted instant."""
            return next(clock_values)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert get_server_time() == first
    assert get_server_time() == second


def test_server_timezone_constant_is_utc():
    """Edge case: the reported timezone label matches the UTC clock."""
    assert SERVER_TIMEZONE == "UTC"
