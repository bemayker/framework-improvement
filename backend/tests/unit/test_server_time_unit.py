"""Unit tests for the server time schema and router function (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers import server_time as server_time_router
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_now_with_plus_zero_offset():
    """Criteria 3 and 4: the schema pins the +00:00 suffix, never Z."""
    response = ServerTimeResponse(now=datetime(2026, 12, 3, 16, 0, 0, tzinfo=UTC))

    dumped = response.model_dump(mode="json")

    assert dumped == {"now": "2026-12-03T16:00:00+00:00", "timezone": "UTC"}
    assert dumped["now"].endswith("+00:00")
    assert not dumped["now"].endswith("Z")


def test_server_time_response_converts_non_utc_aware_value_to_utc():
    """Criterion 2: an aware non-UTC input is serialised in UTC."""
    plus_two = timezone(timedelta(hours=2))

    response = ServerTimeResponse(now=datetime(2026, 12, 3, 18, 0, 0, tzinfo=plus_two))

    assert response.model_dump(mode="json")["now"] == "2026-12-03T16:00:00+00:00"


def test_server_time_response_rejects_naive_datetime():
    """Criterion 2: a naive datetime is rejected at validation."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 3, 16, 0, 0))


def test_get_server_time_reads_clock_on_every_call(monkeypatch):
    """Criterion 2: each call reads the clock again, so values are fresh."""
    readings = iter(
        [
            datetime(2026, 12, 3, 16, 0, 0, tzinfo=UTC),
            datetime(2026, 12, 3, 16, 0, 1, tzinfo=UTC),
        ]
    )

    class StubDatetime:
        """Stands in for the router module's `datetime`, one reading per call."""

        @staticmethod
        def now(tz):
            """Return the next scripted reading."""
            assert tz is UTC
            return next(readings)

    monkeypatch.setattr(server_time_router, "datetime", StubDatetime)

    first = server_time_router.get_server_time()
    second = server_time_router.get_server_time()

    assert first.now == datetime(2026, 12, 3, 16, 0, 0, tzinfo=UTC)
    assert second.now == datetime(2026, 12, 3, 16, 0, 1, tzinfo=UTC)


def test_get_server_time_returns_server_time_response_instance():
    """Criterion 3: the handler returns the schema, not a bare dict."""
    result = server_time_router.get_server_time()

    assert isinstance(result, ServerTimeResponse)
