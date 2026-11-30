"""Unit tests for the uptime service (TEST-07)."""

import pytest

from app.services import uptime_service


def test_get_uptime_returns_seconds_elapsed_since_process_start(monkeypatch):
    """Happy path: uptime is the monotonic difference from the captured start."""
    start = uptime_service._PROCESS_STARTED_MONOTONIC
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: start + 42.5)

    # (start + 42.5) - start is not exact in binary floating point for a large clock reading.
    assert uptime_service.get_uptime().uptime_seconds == pytest.approx(42.5)


def test_get_uptime_returns_zero_when_no_time_has_elapsed(monkeypatch):
    """Edge case: a reading equal to the start reports exactly zero."""
    start = uptime_service._PROCESS_STARTED_MONOTONIC
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: start)

    assert uptime_service.get_uptime().uptime_seconds == 0.0


def test_get_uptime_returns_the_same_started_at_on_every_call(monkeypatch):
    """started_at is captured once and never recomputed between calls."""
    start = uptime_service._PROCESS_STARTED_MONOTONIC
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: start + 1)
    first = uptime_service.get_uptime()
    monkeypatch.setattr(uptime_service.time, "monotonic", lambda: start + 100)
    second = uptime_service.get_uptime()

    assert first.started_at == second.started_at == uptime_service.PROCESS_STARTED_AT
    assert second.uptime_seconds > first.uptime_seconds


def test_process_started_at_is_timezone_aware_utc():
    """The captured start is aware and at a zero UTC offset, never naive."""
    offset = uptime_service.PROCESS_STARTED_AT.utcoffset()

    assert offset is not None
    assert offset.total_seconds() == 0
