"""Business logic for the server clock (FEAT-1, restored by BUG-01).

The time is read on every call, never at import and never cached, so each
request reports its own `now`; a stale value here would look like the
edge-cache defect BUG-01 fixes.
"""

from datetime import datetime, timezone


def get_current_server_time() -> datetime:
    """Return the current time as an aware UTC datetime."""
    return datetime.now(timezone.utc)
