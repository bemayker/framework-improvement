"""Unit tests for the server time router handler (FEAT-1)."""

from datetime import UTC, datetime, timedelta

from app.routers import server_time
from app.routers.server_time import get_server_time
from app.schemas.server_time import ServerTimeResponse


def test_get_server_time_reads_clock_on_every_call(monkeypatch):
    """The clock is read inside the handler, so successive calls differ."""
    ticks = iter(
        [
            datetime(2026, 12, 7, 10, 0, 0, tzinfo=UTC),
            datetime(2026, 12, 7, 10, 0, 0, tzinfo=UTC) + timedelta(seconds=1),
        ]
    )

    class FakeDatetime:
        """Stand-in for datetime whose now() returns successive values."""

        @staticmethod
        def now(tz=None):
            """Return the next scripted instant."""
            return next(ticks)

    monkeypatch.setattr(server_time, "datetime", FakeDatetime)

    first = get_server_time()
    second = get_server_time()

    assert second.now - first.now == timedelta(seconds=1)


def test_get_server_time_returns_aware_utc_datetime():
    """The handler returns the schema with an aware UTC value."""
    response = get_server_time()

    assert isinstance(response, ServerTimeResponse)
    assert response.now.utcoffset() == timedelta(0)


def test_time_route_declares_server_time_response_model():
    """The /api/time route declares ServerTimeResponse, not a bare dict."""
    routes = {route.path: route for route in server_time.router.routes}

    assert routes["/api/time"].response_model is ServerTimeResponse
