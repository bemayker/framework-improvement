"""Response schema for GET /api/uptime (TEST-07)."""

from datetime import UTC, datetime

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """How long the process has been running and when it started."""

    uptime_seconds: float = Field(ge=0)
    started_at: AwareDatetime

    @field_serializer("started_at")
    def serialize_started_at(self, value: datetime) -> str:
        """Emit UTC with the explicit `+00:00` offset, never the `Z` designator."""
        return value.astimezone(UTC).isoformat()
