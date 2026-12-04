"""Unit tests for the server time service clock (BUG-01)."""

from datetime import timedelta

from app.services.server_time_service import get_current_utc_time


def test_get_current_utc_time_returns_aware_utc_datetime():
    """Happy path: the clock returns an aware datetime with a zero UTC offset."""
    now = get_current_utc_time()

    assert now.utcoffset() == timedelta(0)


def test_get_current_utc_time_is_computed_per_call():
    """Edge case: each call computes a fresh value, never a cached object."""
    first = get_current_utc_time()
    second = get_current_utc_time()

    assert first is not second
    assert second >= first


def test_get_current_utc_time_is_never_naive():
    """Error case: a naive datetime would serialise without an offset."""
    now = get_current_utc_time()

    assert now.tzinfo is not None
