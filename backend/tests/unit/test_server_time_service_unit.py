"""Unit tests for the server-time service and schema (FEAT-1, BUG-01)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.schemas.server_time import ServerTimeResponse
from app.services.server_time_service import get_current_server_time


def test_get_current_server_time_returns_aware_utc_datetime():
    """Happy path: the service returns an aware datetime at UTC offset zero."""
    now = get_current_server_time()

    assert now.tzinfo is not None
    assert now.utcoffset() == timedelta(0)


def test_get_current_server_time_is_computed_per_call():
    """Edge case: successive calls are never a cached value."""
    first = get_current_server_time()
    second = get_current_server_time()

    assert second >= first
    assert second is not first


def test_server_time_response_serialises_now_with_explicit_offset():
    """Happy path: now is dumped with +00:00 and timezone is UTC."""
    body = ServerTimeResponse(now=datetime(2026, 12, 6, 1, 2, 3, tzinfo=timezone.utc))

    assert body.model_dump(mode="json") == {
        "now": "2026-12-06T01:02:03+00:00",
        "timezone": "UTC",
    }


def test_server_time_response_rejects_naive_datetime():
    """Error case: a naive datetime is refused."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 6, 1, 2, 3))
