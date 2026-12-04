"""Response schema for GET /api/uptime (TEST-07).

`started_at` is serialised with a numeric `+00:00` offset rather than
Pydantic's default `Z` suffix, because the endpoint promises an explicit UTC
offset.
"""

from datetime import timezone

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """How long the process has been running, and when it started."""

    uptime_seconds: float = Field(ge=0)
    started_at: AwareDatetime

    @field_serializer("started_at", when_used="json")
    def serialize_started_at(self, value: AwareDatetime) -> str:
        """Render the start time in UTC with an explicit `+00:00` offset."""
        return value.astimezone(timezone.utc).isoformat()
