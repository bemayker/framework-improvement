"""Unit tests for the server-time service (BUG-01)."""

from datetime import datetime, timedelta

from app.services.server_time_service import get_current_server_time


def test_get_current_server_time_returns_aware_utc_datetime():
    """Happy path: the value is a datetime with a zero UTC offset."""
    value = get_current_server_time()

    assert isinstance(value, datetime)
    assert value.utcoffset() == timedelta(0)


def test_get_current_server_time_returns_fresh_value_per_call():
    """Edge case: successive calls are distinct objects and never go backwards."""
    first = get_current_server_time()
    second = get_current_server_time()

    assert first is not second
    assert second >= first


def test_get_current_server_time_is_never_naive():
    """Error case: a naive datetime would serialise without an offset."""
    assert get_current_server_time().tzinfo is not None
