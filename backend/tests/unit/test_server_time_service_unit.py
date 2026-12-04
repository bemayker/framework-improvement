"""Unit tests for the server time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    value = get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_isoformat_has_explicit_offset():
    """Edge case: never naive, never `Z`; the offset is spelled `+00:00`."""
    assert get_server_time().isoformat().endswith("+00:00")


def test_get_server_time_returns_fresh_value_per_call(monkeypatch):
    """Criterion 3 (local half): each call reads the clock, nothing is cached."""
    instants = iter(
        [
            datetime(2026, 12, 4, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 4, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    assert get_server_time() != get_server_time()
