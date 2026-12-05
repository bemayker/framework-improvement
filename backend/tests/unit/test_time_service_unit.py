"""Unit tests for the time service (FEAT-1, recreated by BUG-01)."""

from datetime import timedelta

from app.services.time_service import get_current_time


def test_get_current_time_returns_aware_utc():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    current = get_current_time()

    assert current.tzinfo is not None
    assert current.utcoffset() == timedelta(0)


def test_get_current_time_is_computed_per_call():
    """Edge case: two calls differ and time never goes backwards (no import-time caching)."""
    first = get_current_time()
    second = get_current_time()

    assert second != first
    assert second > first


def test_get_current_time_isoformat_has_explicit_offset():
    """Error-shape guard: the serialised value ends in +00:00, never a naive string."""
    serialised = get_current_time().isoformat()

    assert serialised.endswith("+00:00")
