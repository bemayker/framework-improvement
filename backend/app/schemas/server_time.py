"""Response schema for the server time endpoint (BUG-01)."""

from pydantic import BaseModel


class ServerTimeResponse(BaseModel):
    """Response body for GET /api/time."""

    now: str
    timezone: str
