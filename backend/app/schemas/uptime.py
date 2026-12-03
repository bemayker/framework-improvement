"""Response schema for GET /api/uptime (TEST-07).

`started_at` is serialised with the numeric `+00:00` offset rather than
Pydantic's default `Z`, the literal reading of "explicit offset". A field
serializer returning `str` means the OpenAPI document shows it as a plain
string; no criterion concerns that.
"""

from datetime import timezone

from pydantic import AwareDatetime, BaseModel, Field, field_serializer


class UptimeResponse(BaseModel):
    """Seconds the process has been running and its UTC start time."""

    uptime_seconds: float = Field(ge=0)
    started_at: AwareDatetime

    @field_serializer("started_at")
    def serialise_started_at(self, value: AwareDatetime) -> str:
        """Render the start as ISO 8601 in UTC, always ending in `+00:00`."""
        return value.astimezone(timezone.utc).isoformat()
