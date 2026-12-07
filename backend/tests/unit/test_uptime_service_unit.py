"""Unit tests for the uptime service (TEST-07)."""

import logging
from datetime import UTC, datetime, timedelta

from app.services.uptime_service import (
    ProcessStart,
    capture_process_start,
    compute_uptime_seconds,
)


def _start_at(monotonic_start: float) -> ProcessStart:
    return ProcessStart(
        started_at=datetime(2026, 12, 7, 16, 52, 29, tzinfo=UTC),
        monotonic_start=monotonic_start,
    )


def test_capture_process_start_returns_utc_aware_started_at():
    """Happy path: the captured instant is timezone-aware UTC and recent."""
    before = datetime.now(UTC)
    process_start = capture_process_start()
    after = datetime.now(UTC)

    assert process_start.started_at.utcoffset() == timedelta(0)
    assert before <= process_start.started_at <= after


def test_compute_uptime_seconds_returns_elapsed_monotonic_seconds():
    """Happy path: uptime is the monotonic difference."""
    assert compute_uptime_seconds(_start_at(100.0), now_monotonic=112.5) == 12.5


def test_compute_uptime_seconds_is_zero_at_the_start_instant():
    """Edge case: no time has elapsed at the start instant."""
    assert compute_uptime_seconds(_start_at(100.0), now_monotonic=100.0) == 0.0


def test_compute_uptime_seconds_clamps_a_negative_difference_to_zero(caplog):
    """Error case: a start from a foreign clock never yields negative uptime."""
    with caplog.at_level(logging.WARNING, logger="app.services.uptime_service"):
        result = compute_uptime_seconds(_start_at(100.0), now_monotonic=90.0)

    assert result == 0.0
    assert "reporting zero uptime" in caplog.text
