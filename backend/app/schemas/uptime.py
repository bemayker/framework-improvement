"""Response schema for GET /api/uptime (TEST-07)."""

from datetime import datetime, timezone

from pydantic import BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """Response body for GET /api/uptime."""

    uptime_seconds: float = Field(ge=0)
    started_at: datetime

    @field_serializer("started_at")
    def serialize_started_at(self, value: datetime) -> str:
        """Emit UTC with a numeric +00:00 offset (pydantic's default would use Z)."""
        return value.astimezone(timezone.utc).isoformat()
