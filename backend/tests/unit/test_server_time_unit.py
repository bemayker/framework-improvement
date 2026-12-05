"""Unit tests for the server time schema and handler (FEAT-1)."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers import server_time
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serialises_now_with_plus_zero_offset():
    """Happy path: the JSON `now` ends in exactly `+00:00`, never `Z`."""
    response = ServerTimeResponse(now=datetime(2026, 12, 5, 7, 11, 12, 345678, tzinfo=UTC))

    payload = response.model_dump(mode="json")

    assert payload["now"] == "2026-12-05T07:11:12.345678+00:00"
    assert payload["now"].endswith("+00:00")
    assert not payload["now"].endswith("Z")


def test_server_time_response_timezone_is_utc():
    """Shape: `timezone` is fixed to UTC and the key set is exactly two keys."""
    response = ServerTimeResponse(now=datetime(2026, 12, 5, tzinfo=UTC))

    payload = response.model_dump(mode="json")

    assert set(payload) == {"now", "timezone"}
    assert payload["timezone"] == "UTC"


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime is rejected at construction."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 5, 7, 11, 12))


def test_server_time_response_converts_non_utc_input_to_utc():
    """Edge case: an aware non-UTC input serialises as the same instant in UTC."""
    plus_two = timezone(timedelta(hours=2))
    response = ServerTimeResponse(now=datetime(2026, 12, 5, 9, 0, 0, tzinfo=plus_two))

    payload = response.model_dump(mode="json")

    assert payload["now"] == "2026-12-05T07:00:00+00:00"


def test_get_server_time_reads_clock_on_each_call(monkeypatch):
    """Per-request freshness: each call returns the instant read at that call."""
    first = datetime(2026, 12, 5, 7, 0, 0, tzinfo=UTC)
    second = first + timedelta(seconds=1)
    instants = iter([first, second])
    monkeypatch.setattr(server_time, "utc_now", lambda: next(instants))

    first_response = server_time.get_server_time()
    second_response = server_time.get_server_time()

    assert first_response.now == first
    assert second_response.now == second
