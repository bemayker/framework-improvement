"""Unit tests for the server time service (BUG-01, FEAT-1)."""

from datetime import timedelta

from app.services.server_time_service import get_server_time


def test_get_server_time_returns_utc_aware_datetime():
    """Happy path: the datetime is timezone-aware with a zero UTC offset."""
    now = get_server_time()

    assert now.tzinfo is not None
    assert now.utcoffset() == timedelta(0)


def test_get_server_time_is_computed_per_call():
    """Edge case: each call computes a fresh value, never a cached one."""
    first = get_server_time()
    second = get_server_time()

    assert first is not second
    assert second >= first
