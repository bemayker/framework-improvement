"""Unit tests for the server time schema and route declaration (FEAT-1)."""

from datetime import datetime, timedelta, timezone

import pytest
from pydantic import ValidationError

from app.routers.server_time import router
from app.schemas.server_time import ServerTimeResponse


def test_server_time_response_serializes_now_with_plus_zero_offset():
    """Happy path: a UTC datetime serialises with the exact `+00:00` suffix."""
    response = ServerTimeResponse(
        now=datetime(2026, 12, 5, 15, 40, 44, 123456, tzinfo=timezone.utc)
    )

    assert response.model_dump(mode="json") == {
        "now": "2026-12-05T15:40:44.123456+00:00",
        "timezone": "UTC",
    }


def test_server_time_response_converts_aware_datetime_to_utc():
    """Edge case: an aware non-UTC datetime is converted, not passed through."""
    plus_two = timezone(timedelta(hours=2))
    response = ServerTimeResponse(now=datetime(2026, 12, 5, 17, 0, 0, tzinfo=plus_two))

    serialized = response.model_dump(mode="json")["now"]

    assert serialized == "2026-12-05T15:00:00+00:00"
    assert serialized.endswith("+00:00")


def test_server_time_response_rejects_naive_datetime():
    """Error case: a datetime without an offset is refused at construction."""
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=datetime(2026, 12, 5, 15, 40, 44))


def test_server_time_response_timezone_is_utc():
    """The `timezone` field defaults to the literal `UTC` and refuses others."""
    now = datetime(2026, 12, 5, 15, 40, 44, tzinfo=timezone.utc)

    assert ServerTimeResponse(now=now).timezone == "UTC"
    with pytest.raises(ValidationError):
        ServerTimeResponse(now=now, timezone="CET")


def test_get_time_route_declares_server_time_response_model():
    """The route's body is defined by the Pydantic schema, not a bare dict."""
    time_routes = [route for route in router.routes if route.path == "/api/time"]

    assert len(time_routes) == 1
    assert time_routes[0].response_model is ServerTimeResponse
