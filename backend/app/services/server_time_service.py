"""Server time service (FEAT-1, BUG-01).

Design intent: the current time is read on every call and never held at module
level, so no layer of this process can serve a stale value.
"""

from datetime import datetime, timezone


def get_server_time() -> datetime:
    """Return the current time as a timezone-aware UTC datetime."""
    return datetime.now(timezone.utc)
