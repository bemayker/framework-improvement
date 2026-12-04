"""Unit tests for the uptime service (TEST-07), clocks injected, no sleeping.

The service performs no I/O and accepts no input, so it has no error case.
"""

from datetime import datetime, timedelta, timezone

from app.services.uptime_service import (
    ProcessStart,
    capture_process_start,
    get_uptime_seconds,
)

FIXED_START = datetime(2026, 12, 4, 22, 23, 7, 123456, tzinfo=timezone.utc)


def test_capture_process_start_returns_utc_aware_started_at():
    """Happy path: started_at is timezone-aware UTC and the monotonic reference is kept."""
    start = capture_process_start(now=lambda: FIXED_START, monotonic=lambda: 1000.5)

    assert start.started_at == FIXED_START
    assert start.started_at.utcoffset() == timedelta(0)
    assert start.started_monotonic == 1000.5


def test_capture_process_start_default_clock_is_utc_aware():
    """Default clocks: the real wall clock still yields an aware UTC value."""
    start = capture_process_start()

    assert start.started_at.utcoffset() == timedelta(0)


def test_get_uptime_seconds_returns_elapsed_since_start():
    """Happy path: elapsed seconds are now minus the monotonic reference."""
    start = ProcessStart(started_at=FIXED_START, started_monotonic=100.0)

    assert get_uptime_seconds(start, monotonic=lambda: 142.5) == 42.5


def test_get_uptime_seconds_is_zero_at_start_instant():
    """Edge case: reading at the start instant gives exactly zero."""
    start = ProcessStart(started_at=FIXED_START, started_monotonic=100.0)

    assert get_uptime_seconds(start, monotonic=lambda: 100.0) == 0.0


def test_get_uptime_seconds_leaves_started_at_unchanged_across_reads():
    """Edge case: repeated reads never touch the captured start."""
    start = ProcessStart(started_at=FIXED_START, started_monotonic=100.0)

    get_uptime_seconds(start, monotonic=lambda: 101.0)
    get_uptime_seconds(start, monotonic=lambda: 200.0)

    assert start.started_at == FIXED_START
