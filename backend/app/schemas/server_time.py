"""Response schema for the server time endpoint (BUG-01, restoring FEAT-1's route)."""

from typing import Literal

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: str
    timezone: Literal["UTC"]
