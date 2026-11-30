"""Unit tests for the server time service (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service


def test_get_current_utc_time_returns_aware_utc_datetime():
    """Happy path: the result is timezone-aware with a zero UTC offset."""
    result = server_time_service.get_current_utc_time()

    assert result.tzinfo is not None
    assert result.utcoffset() == timedelta(0)


def test_get_current_utc_time_reads_clock_on_every_call(monkeypatch):
    """Edge case: each call reads the clock again instead of caching a value."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        """Stand-in for the datetime class whose now() walks the instants."""

        @staticmethod
        def now(tz):
            """Return the next instant, requiring an explicit timezone."""
            assert tz is timezone.utc
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = server_time_service.get_current_utc_time()
    second = server_time_service.get_current_utc_time()

    assert first != second
