"""Response schema for the server-time endpoint (BUG-01, recreating FEAT-1's slice)."""

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: str
    timezone: str
