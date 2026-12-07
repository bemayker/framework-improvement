"""Response schema for GET /api/time (BUG-01, FEAT-1)."""

from typing import Literal

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """The server's current time as ISO 8601 with an explicit UTC offset."""

    now: str
    timezone: Literal["UTC"]
