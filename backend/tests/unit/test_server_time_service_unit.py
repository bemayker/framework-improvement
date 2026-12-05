"""Unit tests for the server-time service (BUG-01)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service
from app.services.server_time_service import get_server_time


def test_get_server_time_returns_utc_with_explicit_offset():
    """Happy path: the value is aware, parseable and ends in the +00:00 offset."""
    value = get_server_time()

    parsed = datetime.fromisoformat(value)
    assert value.endswith("+00:00")
    assert parsed.utcoffset() == timedelta(0)


def test_get_server_time_converts_non_utc_clock_to_utc(monkeypatch):
    """Edge case: a clock reading in another zone is still rendered in UTC."""
    plus_two = timezone(timedelta(hours=2))
    monkeypatch.setattr(
        server_time_service,
        "_utc_now",
        lambda: datetime(2026, 12, 5, 12, 0, 0, tzinfo=plus_two),
    )

    assert get_server_time() == "2026-12-05T10:00:00+00:00"


def test_get_server_time_returns_fresh_value_per_call(monkeypatch):
    """Freshness: two calls with an advancing clock return different values."""
    readings = iter(
        [
            datetime(2026, 12, 5, 10, 0, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 5, 10, 0, 1, tzinfo=timezone.utc),
        ]
    )
    monkeypatch.setattr(server_time_service, "_utc_now", lambda: next(readings))

    assert get_server_time() != get_server_time()
