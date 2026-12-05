"""Unit tests for the uptime service (TEST-07)."""

from datetime import datetime, timedelta, timezone

from app.services import uptime_service
from app.services.uptime_service import ProcessClock, get_uptime_seconds, start_clock


def test_start_clock_captures_utc_aware_start_time(monkeypatch):
    """Criterion 3: the start time is UTC-aware and paired with a monotonic reading."""
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: 123.5)

    before = datetime.now(timezone.utc)
    clock = start_clock()
    after = datetime.now(timezone.utc)

    assert clock.started_at.utcoffset() == timedelta(0)
    assert before <= clock.started_at <= after
    assert clock.started_monotonic == 123.5


def test_get_uptime_seconds_returns_elapsed_monotonic_time(monkeypatch):
    """Criterion 2: elapsed time is the monotonic difference since the clock started."""
    clock = ProcessClock(
        started_at=datetime(2026, 12, 5, tzinfo=timezone.utc),
        started_monotonic=100.0,
    )
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: 142.5)

    assert get_uptime_seconds(clock) == 42.5


def test_get_uptime_seconds_is_zero_at_start(monkeypatch):
    """Criterion 2 edge: the boundary reading at the start instant is zero, not negative."""
    clock = ProcessClock(
        started_at=datetime(2026, 12, 5, tzinfo=timezone.utc),
        started_monotonic=100.0,
    )
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: 100.0)

    assert get_uptime_seconds(clock) == 0.0
