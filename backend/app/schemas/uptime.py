"""Response schema for the uptime endpoint (TEST-07)."""

from datetime import datetime, timezone

from pydantic import BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """Response body for GET /api/uptime."""

    uptime_seconds: float = Field(ge=0)
    started_at: datetime

    @field_serializer("started_at")
    def _serialise_started_at(self, value: datetime) -> str:
        """Emit UTC with an explicit +00:00 offset, not Pydantic's default Z."""
        return value.astimezone(timezone.utc).isoformat()
