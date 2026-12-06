"""Response schema for GET /api/time (FEAT-1, BUG-01)."""

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """The server's current time and its zone.

    `now` is a string, not a datetime: Pydantic v2 serialises an aware UTC
    datetime with a `Z` suffix, while the contract is the explicit `+00:00`
    offset that `isoformat()` produces.
    """

    now: str
    timezone: str
