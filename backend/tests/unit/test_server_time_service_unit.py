"""Unit tests for the server time service (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    value = get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_reads_the_clock_on_every_call(monkeypatch):
    """Edge case: two calls return two clock readings, so nothing is cached."""
    first_reading = datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc)
    second_reading = datetime(2026, 12, 5, 10, 0, 1, tzinfo=timezone.utc)
    readings = iter([first_reading, second_reading])

    class FakeDatetime:
        """Stand-in for the datetime class that serves scripted readings."""

        @staticmethod
        def now(tz):
            """Return the next scripted reading."""
            return next(readings)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert get_server_time() == first_reading
    assert get_server_time() == second_reading
