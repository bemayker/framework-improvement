"""Response schema for the server time endpoint (FEAT-1, recreated by BUG-01)."""

from typing import Literal

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is a string so the router controls the wire format: an aware UTC
    datetime serialised by isoformat() carries the explicit `+00:00` offset,
    where a Pydantic datetime field would emit a trailing `Z`.
    """

    now: str
    timezone: Literal["UTC"]
