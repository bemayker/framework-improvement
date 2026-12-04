"""Unit tests for the server time service (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the result is timezone-aware with a zero UTC offset."""
    result = get_server_time()

    assert result.tzinfo is not None
    assert result.utcoffset() == timedelta(0)


def test_get_server_time_isoformat_carries_explicit_offset():
    """Edge case: the ISO string ends in +00:00, never naive."""
    assert get_server_time().isoformat().endswith("+00:00")


def test_get_server_time_reads_the_clock_on_every_call(monkeypatch):
    """Error case for a module-level cache: two instants come back as two instants."""
    instants = iter(
        [
            datetime(2026, 1, 1, 0, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 0, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = get_server_time()
    second = get_server_time()

    assert first != second
    assert second - first == timedelta(seconds=1)
