"""Business logic for the server time endpoint (FEAT-1, BUG-01).

The clock is read on every call and never held at module level, so no layer of
this process can hand out a stale value; the edge cache in front of the
deployed API is told not to store the response by the router (BUG-01).
"""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)
