"""Unit tests for the time service (FEAT-1, recreated by BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import time_service
from app.services.time_service import get_current_time


def test_get_current_time_returns_aware_utc():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    current = get_current_time()

    assert current.tzinfo is not None
    assert current.utcoffset() == timedelta(0)


def test_get_current_time_is_computed_per_call(monkeypatch):
    """Edge case: each call reads the clock again (no import-time caching).

    The clock is patched with two fixed instants: real consecutive reads can land in the
    same microsecond, which would make a comparison of real values flaky.
    """
    instants = iter(
        [
            datetime(2026, 1, 1, 12, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 1, 1, 12, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            return next(instants)

    monkeypatch.setattr(time_service, "datetime", FakeDatetime)

    first = time_service.get_current_time()
    second = time_service.get_current_time()

    assert second > first


def test_get_current_time_isoformat_has_explicit_offset():
    """Error-shape guard: the serialised value ends in +00:00, never a naive string."""
    serialised = get_current_time().isoformat()

    assert serialised.endswith("+00:00")
