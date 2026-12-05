"""Business logic for the server clock (BUG-01, restoring FEAT-1's route).

The clock is read on every call and never cached: the endpoint's whole point
is that two requests a moment apart return two different instants.
"""

from datetime import datetime, timezone


def _utc_now() -> datetime:
    """Read the system clock as an aware UTC datetime (a seam tests substitute)."""
    return datetime.now(timezone.utc)


def get_server_time() -> datetime:
    """Return the server's current time as an aware UTC datetime."""
    return _utc_now()
