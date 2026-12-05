"""Unit tests for the server time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware and in UTC."""
    value = get_server_time()

    assert value.tzinfo is not None
    assert value.utcoffset() == timedelta(0)


def test_get_server_time_isoformat_has_explicit_offset():
    """Edge case: the ISO rendering carries an explicit +00:00 offset."""
    value = get_server_time()

    assert value.isoformat().endswith("+00:00")


def test_get_server_time_reads_clock_per_call(monkeypatch):
    """Edge case: each call reads the clock again, nothing is cached."""
    instants = iter(
        [
            datetime(2026, 12, 5, 9, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 9, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_service, "_utc_now", lambda: next(instants))

    first = get_server_time()
    second = get_server_time()

    assert first != second
