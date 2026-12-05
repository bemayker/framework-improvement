"""Response schema for GET /api/time (BUG-01, recreating the FEAT-1 slice)."""

from datetime import datetime

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """The server's current time and the zone it is expressed in."""

    now: datetime
    timezone: str
