"""Server-time service (BUG-01, recreating FEAT-1)."""

from datetime import datetime, timezone

SERVER_TIMEZONE = "UTC"


def get_server_time() -> datetime:
    """Return the current time as an aware UTC datetime, computed per call."""
    return datetime.now(timezone.utc)
