"""Unit tests for the uptime service (TEST-07), using injected fake clocks."""

from datetime import datetime, timezone

import pytest

from app.services.uptime_service import (
    PROCESS_START,
    ProcessStart,
    capture_process_start,
    get_uptime,
)

FIXED_START = datetime(2026, 12, 3, 15, 0, 0, tzinfo=timezone.utc)


def _start_at(monotonic_at: float) -> ProcessStart:
    """Build a ProcessStart at a fixed wall-clock instant."""
    return ProcessStart(started_at=FIXED_START, monotonic_at=monotonic_at)


def test_capture_process_start_records_utc_wall_clock_and_monotonic_reading():
    """Happy path: both injected clocks are read and stored."""
    start = capture_process_start(wall_clock=lambda: FIXED_START, monotonic=lambda: 42.5)

    assert start.started_at == FIXED_START
    assert start.started_at.utcoffset() == timezone.utc.utcoffset(None)
    assert start.monotonic_at == 42.5


def test_capture_process_start_default_wall_clock_is_aware_utc():
    """Edge case: the default wall clock yields an aware UTC datetime."""
    start = capture_process_start()

    assert start.started_at.tzinfo is not None
    assert start.started_at.utcoffset().total_seconds() == 0


def test_get_uptime_returns_elapsed_monotonic_seconds():
    """Happy path: uptime is the monotonic delta since the capture."""
    report = get_uptime(start=_start_at(100.0), monotonic=lambda: 112.5)

    assert report.uptime_seconds == 12.5
    assert report.started_at == FIXED_START


def test_get_uptime_returns_zero_at_the_capture_instant():
    """Edge case: the non-negative boundary is exactly zero."""
    report = get_uptime(start=_start_at(100.0), monotonic=lambda: 100.0)

    assert report.uptime_seconds == 0


def test_get_uptime_increases_between_calls_one_second_apart():
    """Two calls with a monotonic clock one second apart grow by one second."""
    readings = iter([105.0, 106.0])
    start = _start_at(100.0)

    first = get_uptime(start=start, monotonic=lambda: next(readings))
    second = get_uptime(start=start, monotonic=lambda: next(readings))

    assert second.uptime_seconds - first.uptime_seconds == 1.0
    assert first.uptime_seconds >= 0


def test_get_uptime_never_reads_the_wall_clock_again():
    """started_at is the captured object, and no wall clock is consulted."""
    calls: list[str] = []

    def wall_clock() -> datetime:
        calls.append("wall")
        return FIXED_START

    start = capture_process_start(wall_clock=wall_clock, monotonic=lambda: 1.0)
    calls.clear()

    report = get_uptime(start=start, monotonic=lambda: 2.0)

    assert calls == []
    assert report.started_at is start.started_at


def test_process_start_is_captured_once_at_import():
    """get_uptime() with no arguments reuses PROCESS_START on every call."""
    first = get_uptime()
    second = get_uptime()

    assert first.started_at is PROCESS_START.started_at
    assert second.started_at is PROCESS_START.started_at


def test_get_uptime_with_a_monotonic_clock_behind_the_capture_is_negative():
    """Error case: the service does not clamp, the schema rejects negatives."""
    report = get_uptime(start=_start_at(100.0), monotonic=lambda: 99.0)

    assert report.uptime_seconds == pytest.approx(-1.0)
