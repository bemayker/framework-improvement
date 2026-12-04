"""Unit tests for the FEAT-1 ServerTimeResponse schema."""

from datetime import UTC, datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serializes_now_with_plus_zero_offset():
    """Happy path: a UTC value serialises with exactly the +00:00 suffix."""
    response = ServerTimeResponse(now=datetime(2026, 12, 4, 15, 58, 52, 123456, tzinfo=UTC))

    body = response.model_dump(mode="json")

    assert body == {"now": "2026-12-04T15:58:52.123456+00:00", "timezone": "UTC"}
    assert body["now"].endswith("+00:00")
    assert not body["now"].endswith("Z")


def test_server_time_response_converts_non_utc_aware_value_to_utc():
    """Edge case: a +02:00 value is converted, shifting the hour back."""
    plus_two = timezone(timedelta(hours=2))

    response = ServerTimeResponse(now=datetime(2026, 12, 4, 17, 0, 0, tzinfo=plus_two))

    assert response.model_dump(mode="json")["now"] == "2026-12-04T15:00:00.000000+00:00"


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime fails validation at construction."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 4, 15, 0, 0))


def test_server_time_response_timezone_is_utc_literal():
    """The timezone field defaults to UTC and accepts nothing else."""
    now = datetime(2026, 12, 4, 15, 0, 0, tzinfo=UTC)

    assert ServerTimeResponse(now=now).timezone == "UTC"
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=now, timezone="CET")
