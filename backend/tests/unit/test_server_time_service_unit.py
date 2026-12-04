"""Unit tests for the server time service (backend/app/services/server_time_service.py)."""

from datetime import datetime, timedelta, timezone

from app.services import server_time_service


def test_current_utc_time_returns_timezone_aware_utc_value():
    """Happy path: the value is aware and its offset is zero."""
    current = server_time_service.current_utc_time()

    assert current.tzinfo is not None
    assert current.utcoffset() == timedelta(0)


def test_current_utc_time_is_computed_fresh_on_every_call(monkeypatch):
    """Edge case: two calls are two clock reads, never one cached value."""
    instants = iter(
        [
            datetime(2026, 12, 4, 9, 30, 0, tzinfo=timezone.utc),
            datetime(2026, 12, 4, 9, 30, 1, tzinfo=timezone.utc),
        ]
    )

    class FakeDatetime:
        @staticmethod
        def now(tz):
            assert tz is timezone.utc
            return next(instants)

    monkeypatch.setattr(server_time_service, "datetime", FakeDatetime)

    first = server_time_service.current_utc_time()
    second = server_time_service.current_utc_time()

    assert first != second


def test_current_utc_time_asks_the_clock_for_utc_not_local_time(monkeypatch):
    """Error case: a naive local-time read (`now()` with no tz) must fail loudly."""

    class NaiveOnlyDatetime:
        @staticmethod
        def now(tz=None):
            if tz is None:
                raise AssertionError("naive datetime requested")
            return datetime(2026, 12, 4, tzinfo=tz)

    monkeypatch.setattr(server_time_service, "datetime", NaiveOnlyDatetime)

    assert server_time_service.current_utc_time().tzinfo is timezone.utc
