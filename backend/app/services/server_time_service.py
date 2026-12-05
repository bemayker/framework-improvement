"""Business logic for the server's current time (BUG-01, recreating FEAT-1's slice).

The value is computed on every call, never cached or stored, so a client that
asks twice a second apart sees two different values.
"""

from datetime import datetime, timezone

SERVER_TIMEZONE = "UTC"


def _utc_now() -> datetime:
    """Read the clock; a module-level helper so tests can substitute it."""
    return datetime.now(timezone.utc)


def get_server_time() -> str:
    """Return the current time as ISO 8601 in UTC with an explicit +00:00 offset."""
    return _utc_now().astimezone(timezone.utc).isoformat()
