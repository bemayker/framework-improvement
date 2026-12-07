"""Unit tests for the server time service (BUG-01)."""

from datetime import datetime, timedelta, timezone
from unittest.mock import patch

from app.services import server_time_service
from app.services.server_time_service import get_server_now


def test_get_server_now_returns_aware_utc_datetime():
    """Happy path: the value is timezone-aware with a zero UTC offset."""
    now = get_server_now()

    assert isinstance(now, datetime)
    assert now.tzinfo is not None
    assert now.utcoffset() == timedelta(0)


def test_get_server_now_returns_fresh_value_per_call():
    """Edge case: each call recomputes the clock rather than caching a value."""
    first = datetime(2026, 12, 7, 11, 0, 0, tzinfo=timezone.utc)
    second = datetime(2026, 12, 7, 11, 0, 1, tzinfo=timezone.utc)

    with patch.object(server_time_service, "datetime") as fake_datetime:
        fake_datetime.now.side_effect = [first, second]
        results = [get_server_now(), get_server_now()]

    assert results == [first, second]


def test_get_server_now_isoformat_has_explicit_offset():
    """Robustness: the serialised value is never naive."""
    assert get_server_now().isoformat().endswith("+00:00")
