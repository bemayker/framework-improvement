"""Unit tests for the server time schema and router (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers import server_time
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_now_with_plus_zero_offset():
    """The JSON `now` ends with `+00:00`, never `Z`, at microsecond width."""
    body = ServerTimeResponse(
        now=datetime(2026, 12, 6, 6, 30, 10, 123456, tzinfo=UTC)
    ).model_dump(mode="json")

    assert body["now"] == "2026-12-06T06:30:10.123456+00:00"
    assert not body["now"].endswith("Z")


def test_server_time_response_rejects_naive_datetime():
    """A naive datetime fails validation instead of being guessed as UTC."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, 6, 30, 10))


def test_server_time_response_normalises_non_utc_offset_to_utc():
    """An aware non-UTC input is converted to the same instant in UTC."""
    plus_two = timezone(timedelta(hours=2))

    body = ServerTimeResponse(
        now=datetime(2026, 12, 6, 8, 30, 10, tzinfo=plus_two)
    ).model_dump(mode="json")

    assert body["now"] == "2026-12-06T06:30:10.000000+00:00"


def test_server_time_response_declares_now_and_timezone_fields():
    """The schema's field set is exactly `now` and `timezone`, timezone UTC."""
    assert set(ServerTimeResponse.model_fields) == {"now", "timezone"}
    assert ServerTimeResponse.model_fields["timezone"].default == "UTC"


def test_get_server_time_reads_clock_per_call(monkeypatch):
    """Two calls see two clock readings: `now` is not cached at import."""
    instants = iter(
        [
            datetime(2026, 12, 6, 6, 30, 10, tzinfo=UTC),
            datetime(2026, 12, 6, 6, 30, 11, tzinfo=UTC),
        ]
    )

    class FakeDatetime:
        """Stand-in for the `datetime` class returning scripted instants."""

        @staticmethod
        def now(tz):
            """Return the next scripted instant."""
            assert tz is UTC
            return next(instants)

    monkeypatch.setattr(server_time, "datetime", FakeDatetime)

    first = server_time.get_server_time()
    second = server_time.get_server_time()

    assert second.now - first.now == timedelta(seconds=1)


def test_get_server_time_route_uses_server_time_response_model():
    """The route declares the Pydantic schema as its response model."""
    route = next(r for r in server_time.router.routes if r.path == "/api/time")

    assert route.response_model is ServerTimeResponse
