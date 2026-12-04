"""Response schema for the server time endpoint (FEAT-1, recreated by BUG-01)."""

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is a string, not a datetime: `datetime.isoformat()` on an aware UTC
    value keeps the explicit `+00:00` offset, whereas Pydantic's datetime
    serialiser would emit `Z`.
    """

    now: str
    timezone: str
