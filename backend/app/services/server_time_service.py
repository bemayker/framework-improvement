"""Service returning the current server time (BUG-01)."""

from datetime import datetime, timezone

SERVER_TIMEZONE = "UTC"


def get_server_now() -> datetime:
    """Return the current time as an aware UTC datetime, computed on every call."""
    return datetime.now(timezone.utc)
