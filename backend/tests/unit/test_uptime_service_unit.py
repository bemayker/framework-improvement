"""Unit tests for the uptime service (TEST-07)."""

from datetime import datetime, timedelta, timezone

import pytest

from app.services import uptime_service
from app.services.uptime_service import (
    ProcessStart,
    capture_process_start,
    uptime_seconds,
)


def test_capture_process_start_returns_utc_aware_datetime():
    """Happy path: the captured start is a UTC-aware wall-clock time."""
    before = datetime.now(timezone.utc)

    start = capture_process_start()

    after = datetime.now(timezone.utc)
    assert start.started_at.utcoffset() == timedelta(0)
    assert before <= start.started_at <= after


def test_capture_process_start_records_the_monotonic_reading(monkeypatch):
    """Happy path: the monotonic reading comes from the module's clock."""
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 123.5)

    start = capture_process_start()

    assert start.monotonic_start == 123.5


def test_uptime_seconds_returns_monotonic_elapsed_time(monkeypatch):
    """Happy path: uptime is the monotonic clock minus the captured reading."""
    start = ProcessStart(started_at=datetime.now(timezone.utc), monotonic_start=100.0)
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 112.25)

    assert uptime_seconds(start) == 12.25


def test_uptime_seconds_is_zero_at_the_instant_of_capture(monkeypatch):
    """Edge case: no time elapsed reports exactly zero."""
    start = ProcessStart(started_at=datetime.now(timezone.utc), monotonic_start=50.0)
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 50.0)

    assert uptime_seconds(start) == 0.0


def test_uptime_seconds_clamps_to_zero_when_clock_reads_before_start(monkeypatch):
    """Error case: a reading earlier than the start never yields a negative."""
    start = ProcessStart(started_at=datetime.now(timezone.utc), monotonic_start=100.0)
    monkeypatch.setattr(uptime_service, "monotonic", lambda: 99.0)

    assert uptime_seconds(start) == 0.0


def test_process_start_is_immutable():
    """Error case: a captured start cannot be reassigned after the fact."""
    start = capture_process_start()

    with pytest.raises(AttributeError):
        start.monotonic_start = 0.0  # type: ignore[misc]
