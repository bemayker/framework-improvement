"""Unit tests for the server time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import SERVER_TIMEZONE, get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the result is timezone-aware with a zero UTC offset."""
    result = get_server_time()

    assert result.tzinfo is not None
    assert result.utcoffset() == timedelta(0)


def test_get_server_time_isoformat_has_explicit_offset():
    """Edge case: the ISO string carries the explicit +00:00 offset, never a bare time."""
    assert get_server_time().isoformat().endswith("+00:00")


def test_get_server_time_is_computed_per_call(monkeypatch):
    """Error case guard: the clock is read per call, so nothing is frozen at import."""
    first = datetime(2026, 12, 5, 8, 0, 0, tzinfo=timezone.utc)
    second = first + timedelta(seconds=1)
    clock_values = iter([first, second])

    class FakeDatetime:
        @staticmethod
        def now(tz):
            assert tz is timezone.utc
            return next(clock_values)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert get_server_time() == first
    assert get_server_time() == second


def test_server_timezone_constant_is_utc():
    """The advertised timezone label matches the offset the service produces."""
    assert SERVER_TIMEZONE == "UTC"
