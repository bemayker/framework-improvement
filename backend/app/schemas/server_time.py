"""Response schema for GET /api/time (FEAT-1, BUG-01)."""

from typing import Literal

from pydantic import AwareDatetime, BaseModel


class ServerTimeResponse(BaseModel):
    """The server's current time; a naive datetime is rejected."""

    now: AwareDatetime
    timezone: Literal["UTC"]
