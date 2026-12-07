"""Unit tests for the uptime service (TEST-07)."""

from datetime import UTC, datetime, timedelta

from app.services.uptime_service import (
    ProcessStart,
    capture_process_start,
    compute_uptime_seconds,
)


def test_capture_process_start_records_utc_aware_timestamp():
    """Happy path: the wall-clock start is timezone-aware UTC and recent."""
    before = datetime.now(UTC)
    process_start = capture_process_start()
    after = datetime.now(UTC)

    assert process_start.started_at.utcoffset() == timedelta(0)
    assert before <= process_start.started_at <= after
    assert isinstance(process_start.monotonic_start, float)


def test_compute_uptime_seconds_returns_elapsed_monotonic_seconds():
    """Happy path: elapsed seconds come from the injected monotonic clock."""
    process_start = ProcessStart(
        started_at=datetime(2026, 1, 1, tzinfo=UTC), monotonic_start=100.0
    )

    assert compute_uptime_seconds(process_start, now_monotonic=112.5) == 12.5


def test_compute_uptime_seconds_is_zero_at_the_start_instant():
    """Edge case: no time elapsed yields exactly zero."""
    process_start = ProcessStart(
        started_at=datetime(2026, 1, 1, tzinfo=UTC), monotonic_start=50.0
    )

    assert compute_uptime_seconds(process_start, now_monotonic=50.0) == 0.0


def test_compute_uptime_seconds_clamps_negative_difference_to_zero():
    """Error case: a reading before the start never yields negative uptime."""
    process_start = ProcessStart(
        started_at=datetime(2026, 1, 1, tzinfo=UTC), monotonic_start=100.0
    )

    assert compute_uptime_seconds(process_start, now_monotonic=90.0) == 0.0


def test_compute_uptime_seconds_uses_real_clock_by_default():
    """Edge case: with no injected clock the result is a non-negative float."""
    result = compute_uptime_seconds(capture_process_start())

    assert result >= 0.0
