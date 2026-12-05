"""Unit tests for the uptime service (TEST-07)."""

import dataclasses
from datetime import datetime, timedelta, timezone

import pytest

from app.services.uptime_service import (
    ProcessClock,
    compute_uptime_seconds,
    start_process_clock,
)

STARTED_AT = datetime(2026, 12, 5, 6, 0, 0, tzinfo=timezone.utc)


def test_start_process_clock_captures_aware_utc_datetime():
    """Happy path: the captured timestamp is timezone-aware UTC and current."""
    before = datetime.now(timezone.utc)

    clock = start_process_clock()

    after = datetime.now(timezone.utc)
    assert clock.started_at.utcoffset() == timedelta(0)
    assert before <= clock.started_at <= after
    assert isinstance(clock.started_monotonic, float)


def test_compute_uptime_seconds_returns_elapsed_monotonic_time():
    """Happy path: uptime is the monotonic difference."""
    clock = ProcessClock(started_at=STARTED_AT, started_monotonic=100.0)

    assert compute_uptime_seconds(clock, now_monotonic=142.5) == 42.5


def test_compute_uptime_seconds_is_zero_at_start_instant():
    """Edge case: uptime at the start instant is exactly zero."""
    clock = ProcessClock(started_at=STARTED_AT, started_monotonic=100.0)

    assert compute_uptime_seconds(clock, now_monotonic=100.0) == 0


def test_compute_uptime_seconds_reads_the_monotonic_clock_by_default():
    """Edge case: with no explicit instant it is non-negative and non-decreasing."""
    clock = start_process_clock()

    first = compute_uptime_seconds(clock)
    second = compute_uptime_seconds(clock)

    assert 0 <= first <= second


def test_process_clock_is_immutable():
    """Error case: the captured clock cannot be reassigned after startup."""
    clock = ProcessClock(started_at=STARTED_AT, started_monotonic=1.0)

    with pytest.raises(dataclasses.FrozenInstanceError):
        clock.started_at = STARTED_AT + timedelta(seconds=1)
