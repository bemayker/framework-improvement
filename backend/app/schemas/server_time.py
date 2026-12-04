"""Response schema for the server time endpoint (BUG-01, recreating FEAT-1's route)."""

from typing import Literal

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time.

    `now` is a string filled from `datetime.isoformat()` so the offset is the
    explicit `+00:00` form; a Pydantic datetime field would serialise as `Z`.
    """

    now: str
    timezone: Literal["UTC"]
