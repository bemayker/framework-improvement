"""Response schema for the uptime endpoint (TEST-07)."""

from pydantic import AwareDatetime, BaseModel, Field


class UptimeResponse(BaseModel):
    """Response body for GET /api/uptime."""

    uptime_seconds: float = Field(ge=0)
    started_at: AwareDatetime
