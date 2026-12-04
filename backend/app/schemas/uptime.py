"""Response schema for the uptime endpoint (TEST-07).

`started_at` is typed `AwareDatetime` so a naive timestamp is rejected and the
default JSON output of a UTC value carries the `Z` designator. No custom
serializer: it would hide the `date-time` format from the OpenAPI document.
"""

from pydantic import AwareDatetime, BaseModel, NonNegativeFloat


class UptimeResponse(BaseModel):
    """Response body for GET /api/uptime."""

    uptime_seconds: NonNegativeFloat
    started_at: AwareDatetime
