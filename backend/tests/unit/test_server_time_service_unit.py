"""Unit tests for the server time service (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_current_utc_time


def test_get_current_utc_time_returns_offset_aware_utc_string():
    """Happy path: the string parses as aware UTC and ends in +00:00."""
    value = get_current_utc_time()

    parsed = datetime.fromisoformat(value)
    assert parsed.utcoffset() == timedelta(0)
    assert value.endswith("+00:00")


def test_get_current_utc_time_returns_fresh_value_per_call(monkeypatch):
    """Edge case: two calls a second apart differ, so nothing is cached."""
    instants = iter(
        [
            datetime(2026, 12, 6, 8, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 6, 8, 0, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        """Stand-in for the datetime class that yields scripted instants."""

        @staticmethod
        def now(tz):
            """Return the next scripted instant."""
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = get_current_utc_time()
    second = get_current_utc_time()

    assert first != second
